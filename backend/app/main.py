import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, employees, reviews, dashboard

app = FastAPI(title="Crystal People Lite API", version="1.0.0")

# Allow localhost for dev + any Vercel deployment URL set via env
_extra_origins = os.getenv("ALLOWED_ORIGINS", "")
_vercel_origins = [o.strip() for o in _extra_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://performance-monitoring-nu.vercel.app",
        *_vercel_origins,
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(employees.router)
app.include_router(reviews.router)
app.include_router(dashboard.router)


@app.get("/health")
def health():
    return {"status": "ok"}
