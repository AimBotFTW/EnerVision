# EnerVision – Smart Energy Waste Detection System

EnerVision is a production-ready system designed to detect energy anomalies and forecast usage patterns using advanced AI models.

## 🚀 Key Features

- **Real-time Monitoring**: Visualize energy consumption through an intuitive dashboard.
- **AI Anomaly Detection**: Automatically identify spikes, drops, and idle energy waste using Isolation Forest.
- **Smart Forecasting**: Predict future energy demand with ARIMA-based forecasting.
- **Deployment Ready**: Fully configured for Render (backend) and Vercel (frontend).
- **Dockerized**: Easy local development with Docker Compose.

## 🛠 Project Structure

```text
EnerVision/
├── backend/            # FastAPI Backend + ML Models
├── frontend/           # React + Vite Frontend
├── README.md           # This file
├── .gitignore          # Repository clean rules
├── docker-compose.yml  # Local orchestration
└── architecture.md     # System architecture overview
```

## 💻 Local Development

### 1. Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
uvicorn main:app --reload
```

### 2. Frontend Setup
```bash
cd frontend
npm install
cp .env.example .env.local
npm run dev
```

### 3. Docker Compose (Quick Start)
```bash
docker-compose up --build
```

## 🌐 Deployment

### Backend (Render)
1. Connect your GitHub repo to **Render**.
2. Select **Web Service**.
3. Use the following settings:
   - **Environment**: `Python`
   - **Build Command**: `pip install -r requirements.txt`
   - **Start Command**: `gunicorn main:app -k uvicorn.workers.UvicornWorker`
4. Add environment variables from `backend/.env.example`.

### Frontend (Vercel)
1. Connect your GitHub repo to **Vercel**.
2. Vercel will auto-detect the Vite project in the `frontend/` directory.
3. Add environment variables:
   - `VITE_API_BASE_URL`: Your Render backend URL.
   - `VITE_SUPABASE_URL`: Your Supabase URL.
   - `VITE_SUPABASE_ANON_KEY`: Your Supabase Anon Key.

## 📖 API Documentation

Once the backend is running, visit:
- **Swagger UI**: `http://localhost:8000/docs`
- **ReDoc**: `http://localhost:8000/redoc`

## 👨‍💻 Author
Built with ❤️ for sustainable energy future.
