import matplotlib.pyplot as plt
from anomaly import run_full_anomaly_pipeline


def main():

    print("Running Full Anomaly Pipeline...\n")

    df = run_full_anomaly_pipeline(
        nrows=10000,
        contamination=0.03,
        rolling_window=24
    )

    print("Total Records:", len(df))
    print("Statistical Anomalies:", df["Stat_Anomaly"].sum())
    print("Rolling Anomalies:", df["Rolling_Anomaly"].sum())
    print("Isolation Forest Anomalies:", df["IF_Anomaly"].sum())

    print("\nTop Severity Cases:")
    print(
        df.sort_values("Severity_Score", ascending=False)
        .head(5)[
            ["SiteId", "Timestamp", "Value", "Severity_Score"]
        ]
    )

    # ---------------------------
    # Visualization
    # ---------------------------

    df = df.sort_values("Timestamp")

    plt.figure(figsize=(14, 6))

    plt.plot(df["Timestamp"], df["Value"], label="Energy Usage")

    anomalies = df[df["IF_Anomaly"] == True]

    plt.scatter(
        anomalies["Timestamp"],
        anomalies["Value"],
        color="red",
        label="IF Anomaly"
    )

    plt.title("Energy Usage with Detected Anomalies")
    plt.xlabel("Time")
    plt.ylabel("Energy Value")
    plt.legend()

    plt.show()


if __name__ == "__main__":
    main()