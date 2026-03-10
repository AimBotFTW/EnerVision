import pandas as pd
import numpy as np
from sklearn.ensemble import IsolationForest
from typing import Optional


# -------------------------
# Data Loading
# -------------------------

def load_data(file_path: str, nrows: int = 10000):
    df = pd.read_csv(file_path, sep=";", nrows=nrows)
    df["Timestamp"] = pd.to_datetime(df["Timestamp"])
    return df


# -------------------------
# Statistical Detection
# -------------------------

def statistical_anomaly_detection(df):

    df["Z_Score"] = (
        df.groupby("SiteId")["Value"]
        .transform(lambda x: (x - x.mean()) / x.std())
    )

    df["Stat_Anomaly"] = abs(df["Z_Score"]) > 3

    return df


# -------------------------
# Rolling Window Detection
# -------------------------

def rolling_anomaly_detection(df, window=24):

    df = df.sort_values(["SiteId", "Timestamp"])

    df["Rolling_Mean"] = (
        df.groupby("SiteId")["Value"]
        .transform(lambda x: x.rolling(window=window).mean())
    )

    df["Rolling_Std"] = (
        df.groupby("SiteId")["Value"]
        .transform(lambda x: x.rolling(window=window).std())
    )

    df["Rolling_Z"] = np.where(
    df["Rolling_Std"] > 0,
    (df["Value"] - df["Rolling_Mean"]) / df["Rolling_Std"],
    0
)

    df["Rolling_Anomaly"] = abs(df["Rolling_Z"]) > 3

    return df


# -------------------------
# Isolation Forest
# -------------------------

def isolation_forest_per_site(df, contamination=0.03):

    df["IF_Anomaly"] = False
    df["IF_Score"] = 0.0

    for site in df["SiteId"].unique():

        site_data = df[df["SiteId"] == site]

        model = IsolationForest(
            n_estimators=100,
            contamination=contamination,
            random_state=42
        )

        model.fit(site_data[["Value", "Rolling_Z"]].fillna(0))

        preds = model.predict(site_data[["Value", "Rolling_Z"]].fillna(0))
        scores = model.decision_function(site_data[["Value", "Rolling_Z"]].fillna(0))

        df.loc[df["SiteId"] == site, "IF_Anomaly"] = (preds == -1)

        # Invert score so larger = more anomalous
        df.loc[df["SiteId"] == site, "IF_Score"] = -scores

    return df


# -------------------------
# Severity Scoring (Hybrid)
# -------------------------

def compute_severity(df):

    # Step 1 — Raw Hybrid Severity
    df["Severity_Score"] = (
        abs(df["Z_Score"].fillna(0)) * 0.4 +
        abs(df["Rolling_Z"].fillna(0)) * 0.3 +
        abs(df["IF_Score"].fillna(0)) * 0.3
    )

    # Step 2 — Normalize per Site (0–10 scale)
    df["Severity_Score"] = (
        df.groupby("SiteId")["Severity_Score"]
        .transform(lambda x: (x / x.max()) * 10 if x.max() > 0 else 0)
    )

    # Step 3 — Classification
    def classify(score):
        if score < 3:
            return "Mild"
        elif score < 7:
            return "Moderate"
        else:
            return "Critical"

    df["Severity_Level"] = df["Severity_Score"].apply(classify)

    return df

# -------------------------
# Full Pipeline
# -------------------------

def run_full_anomaly_pipeline(df: Optional[pd.DataFrame] = None, nrows: int = 10000, contamination: float = 0.03, rolling_window=24):
    """
    End-to-end pipeline:
    1. Loads data (from provided DataFrame or CSV)
    2. Runs Isolation Forest
    3. Runs Prophet / ARIMA (fallback to Rolling/Statistical for speed)
    4. Computes Ensemble severity score
    """

    if df is None:
        file_path = "data/energy_telemetry.csv"
        df = load_data(file_path, nrows=nrows)

    # Ensure a stable observation identifier for downstream APIs
    if "obs_id" not in df.columns:
        df["obs_id"] = range(1, len(df) + 1)

    df = statistical_anomaly_detection(df)
    df = rolling_anomaly_detection(df, window=rolling_window)
    df = isolation_forest_per_site(df, contamination)
    df = compute_severity(df)

    return df