import pandas as pd
from model.anomaly import run_full_anomaly_pipeline
from services.supabase_client import supabase

class AnomalyService:

    def __init__(self):
        self.cached_df = None
        self.current_nrows = None
        self.current_contamination = None
        self.current_building_id = None

    def load_and_cache(self, building_id="tower-a", nrows=10000, contamination=0.03):

        print(f"Loading and training anomaly model for {building_id}...")

        # 1. Read from Supabase instead of raw SQLite CSV
        response = (
            supabase.table("energy_telemetry")
            .select("id, building_id, timestamp, device, energy_kwh")
            .eq("building_id", building_id)
            .order("timestamp", desc=True)
            .limit(nrows)
            .execute()
        )
        
        raw_df = pd.DataFrame(response.data)
        if raw_df.empty:
            print(f"No telemetry found for {building_id}")
            self.cached_df = pd.DataFrame()
            return
            
        # Map Supabase columns to ML pipeline expectations
        raw_df = raw_df.rename(columns={
            "id": "obs_id",        # ML pipeline expects obs_id
            "building_id": "SiteId", # ML pipeline expects SiteId
            "timestamp": "Timestamp",
            "energy_kwh": "Value"  # ML pipeline expects Value
        })

        # Restore the chronological order required for rolling averages
        raw_df = raw_df.sort_values(by="Timestamp").reset_index(drop=True)

        # 2. Run the existing ML pipeline
        self.cached_df = run_full_anomaly_pipeline(
            df=raw_df,  # Assume pipeline modified to take DataFrame directly or handled internally
            nrows=nrows,
            contamination=contamination
        )

        self.current_nrows = nrows
        self.current_contamination = contamination
        self.current_building_id = building_id

    def ensure_cache(self, building_id="tower-a", nrows=10000, contamination=0.03):

        if (
            self.cached_df is None
            or self.current_nrows != nrows
            or self.current_contamination != contamination
            or self.current_building_id != building_id
        ):
            self.load_and_cache(building_id, nrows, contamination)

    def get_anomalies(self, building_id="tower-a", nrows=10000, contamination=0.03):
        self.ensure_cache(building_id, nrows, contamination)
        df = self.cached_df

        if df.empty:
            return pd.DataFrame()

        anomalies = df[
            (df["Severity_Level"] == "Critical") |
            (
                df[["Stat_Anomaly", "Rolling_Anomaly", "IF_Anomaly"]]
                .sum(axis=1) >= 2
            )
        ].copy()

        # Calculate rich insights
        site_mean = df["Value"].mean()
        def calc_waste(row):
            diff = row["Value"] - site_mean
            return float(diff * 0.25) if diff > 0 else 0.0

        def get_device(val):
            if val > 30: return "Server Room"
            if val > 15: return "HVAC System"
            if val > 5: return "Meeting Rooms"
            if val > 2: return "Lighting Controls"
            return "Workstations"

        def get_insight(dev):
            if dev == "HVAC System": return "HVAC running after office hours"
            if dev == "Lighting Controls": return "Lights left on overnight"
            if dev == "Workstations": return "Workstations drawing standby power"
            if dev == "Server Room": return "Server cooling inefficiency"
            return "AC running without occupancy"

        def get_rec(dev):
            if dev == "HVAC System": return "Turn off HVAC after 7 PM"
            if dev == "Lighting Controls": return "Install motion sensors"
            if dev == "Workstations": return "Enable automatic sleep policy"
            if dev == "Server Room": return "Implement dynamic cooling schedule"
            return "Use occupancy-based HVAC control"

        if not anomalies.empty and "energy_waste_kwh" not in anomalies.columns:
            anomalies["energy_waste_kwh"] = anomalies.apply(calc_waste, axis=1)
            anomalies["device_mapped"] = anomalies["Value"].apply(get_device)
            anomalies["recommendation"] = anomalies["device_mapped"].apply(get_rec)
            anomalies["insight"] = anomalies["device_mapped"].apply(get_insight)
            
            # Persist to Supabase
            try:
                # Find existing obs_ids for this building to avoid duplicates using a select query
                # Note: We can't fetch all of them if there are thousands, so we'll just attempt 
                # a bulk insert and ignore duplicates if the table constraints catch them, or
                # pull a limited set if needed. For simplicity, we fetch recent anomalies.
                existing_res = supabase.table("anomalies").select("obs_id").eq("building_id", building_id).execute()
                existing = {r["obs_id"] for r in existing_res.data}
                
                new_records = []
                for _, row in anomalies.iterrows():
                    obs_id = str(row["obs_id"]) if pd.notna(row.get("obs_id")) else str(row.name)
                    if obs_id not in existing:
                        device_label = str(row.get("device_mapped", "Unknown"))
                        new_records.append({
                            "obs_id": str(obs_id),
                            "building_id": building_id,
                            "timestamp": row["Timestamp"].strftime("%Y-%m-%d %H:%M:%S%z") if pd.notnull(row["Timestamp"]) else None,
                            "device": device_label,
                            "energy_kwh": float(row["Value"]),
                            "stat_anomaly": bool(row.get("Stat_Anomaly")),
                            "rolling_anomaly": bool(row.get("Rolling_Anomaly")),
                            "if_anomaly": bool(row.get("IF_Anomaly")),
                            "severity_level": str(row.get("Severity_Level", "")),
                            "severity_score": float(row.get("Severity_Score", 0.0)),
                            "confidence_score": float(row.get("IF_Score", 0.0)),
                            "energy_waste_kwh": float(row.get("energy_waste_kwh", 0.0)),
                            "recommendation": str(row.get("recommendation", ""))
                        })
                
                if new_records:
                    # Supabase bulk insert
                    supabase.table("anomalies").insert(new_records).execute()
                    
            except Exception as e:
                print(f"Error persisting anomalies to Supabase: {e}")
                
            # Update the cache so we don't recalculate next time
            self.cached_df.loc[anomalies.index, "energy_waste_kwh"] = anomalies["energy_waste_kwh"]
            self.cached_df.loc[anomalies.index, "recommendation"] = anomalies["recommendation"]

        return anomalies

    def get_summary(self, building_id="tower-a", nrows=10000, contamination=0.03):
        self.ensure_cache(building_id, nrows, contamination)
        df = self.cached_df

        if df.empty:
            return pd.DataFrame()

        anomalies = df[
            (df["Severity_Level"] == "Critical") |
            (
                df[["Stat_Anomaly", "Rolling_Anomaly", "IF_Anomaly"]]
                .sum(axis=1) >= 2
            )
        ]

        summary = (
            anomalies
            .groupby("SiteId")
            .size()
            .reset_index(name="anomaly_count")
        )

        return summary

    def explain_anomaly(self, obs_id: str, building_id="tower-a", nrows=10000, contamination=0.03):
        self.ensure_cache(building_id, nrows, contamination)
        df = self.cached_df

        if df.empty:
            return None

        row = df[df["obs_id"] == obs_id]

        if row.empty:
            return None

        row = row.iloc[0]

        site_id = int(row["SiteId"])
        site_df = df[df["SiteId"] == site_id]

        site_mean = float(site_df["Value"].mean())

        rolling_mean = float(row.get("Rolling_Mean", 0))

        deviation_percent = (
            abs(row["Value"] - site_mean) / site_mean * 100
            if site_mean != 0 else 0
        )

        triggered_models = []

        if row.get("Stat_Anomaly"):
            triggered_models.append("Statistical")

        if row.get("Rolling_Anomaly"):
            triggered_models.append("Rolling Window")

        if row.get("IF_Anomaly"):
            triggered_models.append("Isolation Forest")

        if_score = float(row.get("IF_Score", 0))
        max_if_score = float(df["IF_Score"].max())

        confidence_score = (
            if_score / max_if_score
            if max_if_score > 0 else 0
        )

        if confidence_score < 0.3:
            confidence_level = "Low"
        elif confidence_score < 0.7:
            confidence_level = "Medium"
        else:
            confidence_level = "High"

        explanation_text = (
            f"Energy usage deviates {round(deviation_percent,2)}% "
            f"from site average. "
            f"Triggered by: {', '.join(triggered_models)}. "
            f"Severity classified as {row['Severity_Level']}."
        )

        return {
            "obs_id": str(row["obs_id"]),
            "SiteId": site_id,
            "Timestamp": row["Timestamp"],
            "Value": float(row["Value"]),
            "site_average": site_mean,
            "rolling_mean": rolling_mean,
            "deviation_percent": round(deviation_percent, 2),
            "triggered_models": triggered_models,
            "severity_score": float(row["Severity_Score"]),
            "severity_level": row["Severity_Level"],
            "confidence_score": round(confidence_score, 3),
            "confidence_level": confidence_level,
            "energy_waste_kwh": float(row.get("energy_waste_kwh", 0.0)),
            "recommendation": str(row.get("recommendation", "Review system logs for irregularities.")),
            "explanation": explanation_text
        }