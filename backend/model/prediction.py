import pandas as pd
import numpy as np
from statsmodels.tsa.arima.model import ARIMA
from datetime import timedelta


class EnergyPredictor:

    def __init__(self):
        self.models = {}
        self.last_timestamps = {}
        self.site_means = {}

    # -----------------------------
    # TRAIN MODEL PER SITE
    # -----------------------------
    def train_per_site(self, df):

        df = df.sort_values("Timestamp")

        for site in df["SiteId"].unique():

            site_df = df[df["SiteId"] == site].copy()

            if len(site_df) < 30:
                continue  # Not enough data for ARIMA

            series = site_df["Value"]

            try:
                model = ARIMA(series, order=(2, 1, 2))
                fitted_model = model.fit()
            except Exception:
                # If ARIMA fails for this site, skip it so the API can
                # gracefully fall back to another site.
                continue

            self.models[site] = fitted_model
            last_ts = site_df["Timestamp"].iloc[-1]
            if isinstance(last_ts, str):
                self.last_timestamps[site] = pd.to_datetime(last_ts)
            else:
                self.last_timestamps[site] = last_ts
            self.site_means[site] = site_df["Value"].mean()

    # -----------------------------
    # FORECAST
    # -----------------------------
    def forecast(self, site_id, steps=24):

        if site_id not in self.models:
            return None

        model = self.models[site_id]
        forecast_result = model.get_forecast(steps=steps)

        # Scrub NaNs to 0.0 for strict JSON Serialization compliance
        forecast_values = np.nan_to_num(forecast_result.predicted_mean, nan=0.0)
        conf_int = np.nan_to_num(forecast_result.conf_int(), nan=0.0)

        last_timestamp = self.last_timestamps[site_id]
        site_mean = self.site_means[site_id]

        future_timestamps = [
            last_timestamp + timedelta(hours=i + 1)
            for i in range(steps)
        ]

        # Compute trend direction
        if forecast_values[-1] > forecast_values[0]:
            overall_trend = "Rising"
        elif forecast_values[-1] < forecast_values[0]:
            overall_trend = "Falling"
        else:
            overall_trend = "Stable"

        forecast_rows = []

        for i in range(steps):

            predicted = float(forecast_values[i])
            lower = float(conf_int[i][0])
            upper = float(conf_int[i][1])

            confidence_width = upper - lower

            # Risk if predicted significantly above historical mean
            risk_flag = predicted > site_mean * 1.2

            # Local trend
            if i > 0:
                if forecast_values[i] > forecast_values[i - 1]:
                    trend_direction = "Up"
                elif forecast_values[i] < forecast_values[i - 1]:
                    trend_direction = "Down"
                else:
                    trend_direction = "Flat"
            else:
                trend_direction = "Start"

            forecast_rows.append({
                "Timestamp": future_timestamps[i],
                "Predicted_Value": predicted,
                "Lower_Bound": lower,
                "Upper_Bound": upper,
                "confidence_width": confidence_width,
                "trend_direction": trend_direction,
                "risk_flag": risk_flag
            })

        forecast_df = pd.DataFrame(forecast_rows)

        return forecast_df, overall_trend