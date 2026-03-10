# EnerVision Architecture

EnerVision is a smart energy waste detection system that leverages machine learning to identify anomalies and forecast energy usage.

## System Overview

```mermaid
graph TD
    subgraph Frontend
        React[React + Vite]
        Axios[Axios Service Layer]
    end

    subgraph Backend
        FastAPI[FastAPI]
        ML[ML Models: Isolation Forest, ARIMA]
        DB[(SQLite / Supabase)]
    end

    React --> Axios
    Axios --> FastAPI
    FastAPI --> DB
    FastAPI --> ML
```

## Components

### Frontend
- **React + Vite**: High-performance UI with real-time telemetry visualization.
- **Axios Service Layer**: Centralized API management for easy environment-based switching.
- **Framer Motion**: Smooth micro-animations for enhanced UX.
- **Recharts**: Dynamic data visualization for energy trends and anomalies.

### Backend
- **FastAPI**: Asynchronous Python backend for high-performance API endpoints.
- **Machine Learning**:
  - **Anomaly Detection**: Using Isolation Forest to detect irregular energy consumption patterns.
  - **Forecasting**: Using ARIMA/Statsmodels for energy usage prediction.
- **Database**:
  - **SQLite**: Local development database.
  - **Supabase**: Production-grade database and authentication.

### Deployment
- **Backend**: Render (connected via `render.yaml` and `Dockerfile`).
- **Frontend**: Vercel (integrated with GitHub).
- **Environment Management**: Unified `.env` structure for both environments.
