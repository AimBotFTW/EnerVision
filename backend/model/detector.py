import pandas as pd
from sklearn.ensemble import IsolationForest


class RealTimeAnomalyDetector:

    def __init__(self, contamination=0.03):
        self.contamination = contamination
        self.models = {}

    def train_per_site(self, df):
        """
        Train one Isolation Forest model per SiteId.
        """

        for site in df["SiteId"].unique():

            site_data = df[df["SiteId"] == site]

            model = IsolationForest(
                n_estimators=100,
                contamination=self.contamination,
                random_state=42
            )

            model.fit(site_data[["Value"]])
            self.models[site] = model

    def score_new_data(self, df):
        """
        Score new incoming data using trained models.
        """

        df["RT_IF_Anomaly"] = False
        df["RT_IF_Score"] = 0.0

        for site in df["SiteId"].unique():

            if site not in self.models:
                continue

            site_data = df[df["SiteId"] == site]
            model = self.models[site]

            preds = model.predict(site_data[["Value"]])
            scores = model.decision_function(site_data[["Value"]])

            df.loc[df["SiteId"] == site, "RT_IF_Anomaly"] = (preds == -1)
            df.loc[df["SiteId"] == site, "RT_IF_Score"] = scores

        return df