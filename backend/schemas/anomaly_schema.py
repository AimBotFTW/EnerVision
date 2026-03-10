from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime


class BuildingBase(BaseModel):
    name: str
    location: str
    user_id: str

class BuildingResponse(BuildingBase):
    id: str
    
    class Config:
        from_attributes = True

class TelemetryBase(BaseModel):
    building_id: str
    timestamp: str
    device: str
    value: float

class TelemetryResponse(TelemetryBase):
    id: str
    
    class Config:
        from_attributes = True

class AnomalyRecord(BaseModel):
    obs_id: str
    SiteId: str
    Timestamp: datetime
    ForecastId: Optional[int] = None
    Value: float

    # Detection Flags
    Stat_Anomaly: Optional[bool] = None
    Rolling_Anomaly: Optional[bool] = None
    IF_Anomaly: bool

    # Detection Scores
    Z_Score: Optional[float] = None
    Rolling_Z: Optional[float] = None
    IF_Score: Optional[float] = None

    # Final Hybrid Severity
    Severity_Score: float
    Severity_Level: str
    
    # Extra persistent fields
    energy_waste_kwh: Optional[float] = None
    recommendation: Optional[str] = None


class AnomalyResponse(BaseModel):
    total_records: int
    total_anomalies: int
    anomaly_rate_percent: float
    sample_anomalies: List[AnomalyRecord]


class SiteSummary(BaseModel):
    SiteId: str
    anomaly_count: int

class AnomalyExplanation(BaseModel):
    obs_id: str
    SiteId: str
    Timestamp: datetime
    Value: float

    site_average: float
    rolling_mean: float
    deviation_percent: float

    triggered_models: List[str]

    severity_score: float
    severity_level: str

    confidence_score: float
    confidence_level: str

    energy_waste_kwh: Optional[float] = None
    recommendation: Optional[str] = None

    explanation: str

class MetricsResponse(BaseModel):
    total_energy_wh: float
    total_waste_wh: float
    co2_saved_kg: float
    potential_savings_currency: float