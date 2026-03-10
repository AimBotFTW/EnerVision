import logging
import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger("enervision-backend")


app = FastAPI(
    title="EnerVision AI Backend",
    description="Advanced Energy Anomaly Detection & Forecasting API",
    version="2.0"
)

# CORS configuration
allowed_origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup_event():
    logger.info("EnerVision Backend is starting up...")

# Include API routes
app.include_router(router)


@app.get("/")
def root():
    return {
        "status": "EnerVision Backend Online",
        "message": "Anomaly Detection + Forecasting Engine Ready"
    }