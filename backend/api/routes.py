from fastapi import APIRouter, Query, HTTPException, UploadFile, File
from typing import List
import pandas as pd

from schemas.anomaly_schema import (
    AnomalyResponse,
    SiteSummary,
    AnomalyRecord,
    AnomalyExplanation,
    MetricsResponse,
    BuildingBase,
    BuildingResponse,
    TelemetryBase,
    TelemetryResponse
)

from schemas.forecast_schema import (
    ForecastResponse,
    ForecastPoint
)

from services.anomaly_service import AnomalyService
from model.prediction import EnergyPredictor
from services.supabase_client import supabase

router = APIRouter()

# =========================================================
# SERVICES
# =========================================================
anomaly_service = AnomalyService()
predictor = EnergyPredictor()


@router.post("/buildings", response_model=BuildingResponse)
def create_building(building: BuildingBase):
    res = supabase.table("buildings").insert({
        "name": building.name,
        "location": building.location,
        "user_id": building.user_id
    }).execute()
    return res.data[0]

@router.get("/buildings/{user_id}", response_model=List[BuildingResponse])
def get_buildings(user_id: str):
    res = supabase.table("buildings").select("*").eq("user_id", user_id).execute()
    return res.data

# =========================================================
# TELEMETRY ENDPOINT
# =========================================================
@router.post("/telemetry", response_model=TelemetryResponse)
def create_telemetry(telemetry: TelemetryBase):
    res = supabase.table("energy_telemetry").insert({
        "building_id": telemetry.building_id,
        "timestamp": telemetry.timestamp,
        "device": telemetry.device,
        "energy_kwh": telemetry.value
    }).execute()
    
    # Map back to value for response schema compatibility
    data = res.data[0]
    data["value"] = data.pop("energy_kwh")
    return data

@router.get("/telemetry/{building_id}", response_model=List[TelemetryResponse])
def get_telemetry(building_id: str, limit: int = 100):
    res = supabase.table("energy_telemetry").select("*").eq("building_id", building_id).order("timestamp", desc=True).limit(limit).execute()
    data = res.data
    for item in data:
        item["value"] = item.pop("energy_kwh")
    return data

@router.post("/telemetry/demo")
def generate_demo_telemetry(building_id: str):
    import datetime
    import random
    
    devices = [
        {"name": "HVAC System", "base": 25.0, "variance": 10.0},
        {"name": "Lighting Controls", "base": 8.0, "variance": 2.0},
        {"name": "Workstations", "base": 12.0, "variance": 5.0},
        {"name": "Server Room", "base": 40.0, "variance": 3.0}
    ]
    
    now = datetime.datetime.now(datetime.timezone.utc)
    records = []
    
    # Generate 96 intervals (24 hours * 4 intervals/hr @ 15m)
    for i in range(96):
        ts = now - datetime.timedelta(minutes=15 * (95 - i))
        ts_str = ts.strftime("%Y-%m-%d %H:%M:%S%z")
        
        # Determine if it's working hours (roughly 8 AM to 6 PM UTC for this demo)
        is_working_hours = 8 <= ts.hour <= 18
        
        for dev in devices:
            # Drop usage significantly outside working hours, except for Server Room
            multiplier = 1.0 if (is_working_hours or dev["name"] == "Server Room") else 0.3
            
            # Subtly inject an anomaly near the end
            is_anomaly = (i == 90 and dev["name"] == "HVAC System")
            val = (dev["base"] + random.uniform(-dev["variance"], dev["variance"])) * multiplier
            
            if is_anomaly:
                val += 45.0  # Massive spike
                
            records.append({
                "building_id": building_id,
                "timestamp": ts_str,
                "device": dev["name"],
                "energy_kwh": round(max(0.1, val), 2)
            })
            
    # Bulk insert
    try:
        supabase.table("energy_telemetry").insert(records).execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate demo data: {str(e)}")
        
    # Trigger anomaly detection pipeline instantly
    anomaly_service.get_anomalies(building_id=building_id)
    
    return {"status": "success", "message": f"Generated {len(records)} demo readings and triggered analysis."}

@router.post("/telemetry/upload")
async def upload_telemetry_csv(building_id: str, file: UploadFile = File(...)):
    import io
    
    if not file.filename.endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files are allowed.")
        
    content = await file.read()
    try:
        df = pd.read_csv(io.BytesIO(content))
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to parse CSV: {str(e)}")
        
    required_cols = {"timestamp", "device", "energy_kwh"}
    if not required_cols.issubset(set(df.columns)):
        raise HTTPException(
            status_code=400, 
            detail=f"CSV is missing required columns. Expected: {required_cols}, Found: {list(df.columns)}"
        )
        
    records = []
    for _, row in df.iterrows():
        records.append({
            "building_id": building_id,
            "timestamp": row["timestamp"],
            "device": row["device"],
            "energy_kwh": float(row["energy_kwh"])
        })
        
    if not records:
        raise HTTPException(status_code=400, detail="CSV contains no rows.")
        
    # Bulk insert
    try:
        supabase.table("energy_telemetry").insert(records).execute()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Database insertion failed: {str(e)}")
        
    # Trigger anomaly detection
    anomaly_service.get_anomalies(building_id=building_id)
    
    return {"status": "success", "message": f"Successfully uploaded and analyzed {len(records)} telemetry records."}

# =========================================================
# ANOMALY ENDPOINT
# =========================================================
@router.get("/anomalies", response_model=AnomalyResponse)
def get_anomalies(
    building_id: str = Query("tower-a"),
    nrows: int = Query(10000, ge=1000, le=100000),
    contamination: float = Query(0.03, ge=0.001, le=0.2)
):
    anomalies_df = anomaly_service.get_anomalies(
        building_id=building_id,
        nrows=nrows,
        contamination=contamination
    )

    total_records = len(anomaly_service.cached_df) if anomaly_service.cached_df is not None else 0
    
    if anomalies_df.empty:
        return AnomalyResponse(
            total_records=total_records,
            total_anomalies=0,
            anomaly_rate_percent=0.0,
            sample_anomalies=[]
        )

    total_anomalies = anomalies_df.shape[0]

    records = anomalies_df.head(20).to_dict(orient="records")

    clean_records = [
        AnomalyRecord(
            obs_id=str(r["obs_id"]),
            SiteId=r["SiteId"],
            Timestamp=r["Timestamp"],
            ForecastId=int(r.get("ForecastId", 0)),
            Value=float(r["Value"]),

            Stat_Anomaly=r.get("Stat_Anomaly"),
            Rolling_Anomaly=r.get("Rolling_Anomaly"),
            IF_Anomaly=bool(r["IF_Anomaly"]),

            Z_Score=float(r["Z_Score"]) if pd.notna(r.get("Z_Score")) else None,
            Rolling_Z=float(r["Rolling_Z"]) if pd.notna(r.get("Rolling_Z")) else None,
            IF_Score=float(r["IF_Score"]) if pd.notna(r.get("IF_Score")) else None,

            Severity_Score=float(r["Severity_Score"]),
            Severity_Level=r["Severity_Level"],
            energy_waste_kwh=float(r.get("energy_waste_kwh")) if pd.notnull(r.get("energy_waste_kwh")) else None,
            recommendation=r.get("recommendation") if pd.notnull(r.get("recommendation")) else None,
        )
        for r in records
    ]

    return AnomalyResponse(
        total_records=total_records,
        total_anomalies=total_anomalies,
        anomaly_rate_percent=round(
            total_anomalies / total_records * 100, 2
        ),
        sample_anomalies=clean_records
    )


# =========================================================
# SUMMARY ENDPOINT
# =========================================================
@router.get("/summary", response_model=List[SiteSummary])
def get_summary(
    building_id: str = Query("tower-a"),
    nrows: int = Query(10000, ge=1000, le=100000),
    contamination: float = Query(0.03, ge=0.001, le=0.2)
):
    summary_df = anomaly_service.get_summary(
        building_id=building_id,
        nrows=nrows,
        contamination=contamination
    )

    if summary_df.empty:
        return []

    records = summary_df.to_dict(orient="records")

    return [
        SiteSummary(
            SiteId=r["SiteId"],
            anomaly_count=int(r["anomaly_count"])
        )
        for r in records
    ]


# =========================================================
# METRICS ENDPOINT
# =========================================================
@router.get("/metrics", response_model=MetricsResponse)
def get_metrics(
    building_id: str = Query("tower-a"),
    nrows: int = Query(10000, ge=1000, le=100000),
    contamination: float = Query(0.03, ge=0.001, le=0.2)
):
    # Fetch anomalies to calculate metrics (or do a faster query if needed)
    anomalies_df = anomaly_service.get_anomalies(
        building_id=building_id,
        nrows=nrows,
        contamination=contamination
    )
    
    # Calculate some realistic dummy metrics from the data
    # In a real app, total energy would be the sum of all values, 
    # but since this is sample data, we'll extrapolate it slightly.
    if anomalies_df.empty:
        return MetricsResponse(
            total_energy_wh=0.0,
            total_waste_wh=0.0,
            co2_saved_kg=0.0,
            potential_savings_currency=0.0
        )

    base_waste_kwh = float(anomalies_df["Value"].sum())
    
    # Send as Wh for frontend scaling logic
    base_waste_wh = base_waste_kwh * 1000
    total_energy_wh = base_waste_wh * 15.4 # Extrapolated Total Energy
    
    co2_saved = float(base_waste_kwh * 0.82)
    potential_savings = float(base_waste_kwh * 8.0) # Assume 8 currency units per kWh

    return MetricsResponse(
        total_energy_wh=total_energy_wh,
        total_waste_wh=base_waste_wh,
        co2_saved_kg=co2_saved,
        potential_savings_currency=potential_savings
    )


# =========================================================
# FORECAST ENDPOINT
# =========================================================
@router.get("/forecast", response_model=ForecastResponse)
def get_forecast(
    building_id: str = Query("tower-a"),
    site_id: str = Query(...),
    horizon: int = Query(24, ge=1, le=168),
    nrows: int = Query(10000, ge=1000, le=100000),
    contamination: float = Query(0.03, ge=0.001, le=0.2)
):
    anomaly_service.ensure_cache(building_id, nrows, contamination)
    df = anomaly_service.cached_df

    if df is None or df.empty:
        return ForecastResponse(
            site_id=site_id,
            horizon=horizon,
            trend_overall="Unavailable (no telemetry)",
            forecast=[]
        )

    predictor.train_per_site(df)

    # Determine which site to forecast for:
    # - Prefer the requested site_id if a model exists
    # - Otherwise fall back to the most active site in the dataset
    available_sites = list(predictor.models.keys())

    if not available_sites:
        return ForecastResponse(
            site_id=site_id,
            horizon=horizon,
            trend_overall="Unavailable (no sites with enough data for forecasting)",
            forecast=[]
        )

    target_site_id = site_id
    used_fallback = False

    if site_id not in predictor.models:
        # Choose the SiteId with the most observations as a sensible default
        most_active_site = str(df["SiteId"].value_counts().idxmax())
        target_site_id = most_active_site
        used_fallback = True

    result = predictor.forecast(target_site_id, steps=horizon)

    if result is None:
        return ForecastResponse(
            site_id=site_id,
            horizon=horizon,
            trend_overall="Unavailable",
            forecast=[]
        )

    forecast_df, overall_trend = result

    records = forecast_df.to_dict(orient="records")

    clean_forecast = [
        ForecastPoint(
            Timestamp=r["Timestamp"],
            Predicted_Value=float(r["Predicted_Value"]),
            Lower_Bound=float(r["Lower_Bound"]),
            Upper_Bound=float(r["Upper_Bound"]),
            confidence_width=float(r["confidence_width"]),
            trend_direction=r["trend_direction"],
            risk_flag=bool(r["risk_flag"]),
        )
        for r in records
    ]

    return ForecastResponse(
        site_id=target_site_id,
        horizon=horizon,
        trend_overall=(
            f"{overall_trend} (fallback from requested site {site_id})"
            if used_fallback
            else overall_trend
        ),
        forecast=clean_forecast
    )


# =========================================================
# EXPLANATION ENDPOINT (CLEAN ARCHITECTURE)
# =========================================================
@router.get("/anomaly/explain", response_model=AnomalyExplanation)
def explain_anomaly(
    obs_id: str,
    building_id: str = Query("tower-a"),
    nrows: int = Query(10000, ge=1000, le=100000),
    contamination: float = Query(0.03, ge=0.001, le=0.2)
):
    explanation = anomaly_service.explain_anomaly(
        obs_id=obs_id,
        building_id=building_id,
        nrows=nrows,
        contamination=contamination
    )

    if explanation is None:
        return {"error": "Invalid obs_id"}

    return explanation