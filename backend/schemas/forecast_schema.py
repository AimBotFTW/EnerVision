from pydantic import BaseModel
from typing import List
from datetime import datetime


class ForecastPoint(BaseModel):
    Timestamp: datetime
    Predicted_Value: float
    Lower_Bound: float
    Upper_Bound: float
    confidence_width: float
    trend_direction: str
    risk_flag: bool


class ForecastResponse(BaseModel):
    site_id: str
    horizon: int
    trend_overall: str
    forecast: List[ForecastPoint]