import pandas as pd
from sqlalchemy.orm import Session
from database import SessionLocal, engine
import models
import os

def seed_db():
    print("Creating tables...")
    models.Base.metadata.create_all(bind=engine)

    db: Session = SessionLocal()

    print("Checking if seeded...")
    if db.query(models.EnergyTelemetry).first():
        print("Database already seeded. Skipping.")
        db.close()
        return

    csv_path = "data/energy.csv"
    if not os.path.exists(csv_path):
        print(f"Error: {csv_path} not found.")
        db.close()
        return

    print("Reading CSV data...")
    df = pd.read_csv(csv_path)
    
    # We will simulate all this data belongs to standard demo building 1
    # But for robustness we'll create the demo building if it doesn't exist
    building_id = "tower-a"
    bldg = db.query(models.Building).filter(models.Building.id == building_id).first()
    if not bldg:
        bldg = models.Building(
            id=building_id,
            name="Office Tower A",
            location="Downtown Metro",
            user_id="demo@enervision.ai"
        )
        db.add(bldg)
        db.commit()

    print(f"Inserting {len(df)} telemetry records...")
    
    # Fast bulk insert
    records = []
    for _, row in df.iterrows():
        # Add basic info to models.EnergyTelemetry
        records.append(
            models.EnergyTelemetry(
                building_id=building_id,
                timestamp=row["Timestamp"],
                device="HVAC System",
                value=float(row["Value"])
            )
        )
        
        # We can insert batches if needed
        if len(records) >= 5000:
            db.bulk_save_objects(records)
            db.commit()
            records = []
            
    if records:
        db.bulk_save_objects(records)
        db.commit()

    print("Database seeding complete.")
    db.close()

if __name__ == "__main__":
    seed_db()
