"""
OmniCare AI — Main FastAPI Application
AI-powered Doctor Consultant Assistant
"""
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from contextlib import asynccontextmanager
import time

from app.config import settings
from app.routes import auth, chat, patients, appointments, upload, doctor


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown events."""
    print("🏥 OmniCare AI Backend starting...")
    print(f"   Environment: {settings.app_env}")
    print(f"   Ollama URL: {settings.ollama_base_url}")
    print(f"   Model: {settings.ollama_model}")
    print("   Ready to accept connections!")
    yield
    print("🏥 OmniCare AI Backend shutting down...")


app = FastAPI(
    title="OmniCare AI",
    description="AI-powered Doctor Consultant Assistant — Bilingual healthcare assistant with chat, voice, and image processing",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────
origins = settings.cors_origins.split(",")
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins + ["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Rate limiting middleware ──────────────────────────
_request_counts: dict = {}


@app.middleware("http")
async def rate_limiter(request: Request, call_next):
    """Simple rate limiting: 100 requests per minute per IP."""
    client_ip = request.client.host
    now = time.time()

    if client_ip not in _request_counts:
        _request_counts[client_ip] = []

    # Clean old entries
    _request_counts[client_ip] = [
        t for t in _request_counts[client_ip] if now - t < 60
    ]

    if len(_request_counts[client_ip]) >= 100:
        return JSONResponse(
            status_code=429,
            content={"detail": "Too many requests. Please wait a moment."},
        )

    _request_counts[client_ip].append(now)
    response = await call_next(request)
    return response


# ── Routes ────────────────────────────────────────────
app.include_router(auth.router, prefix="/api")
app.include_router(chat.router, prefix="/api")
app.include_router(patients.router, prefix="/api")
app.include_router(appointments.router, prefix="/api")
app.include_router(upload.router, prefix="/api")
app.include_router(doctor.router, prefix="/api")


# ── Health check ──────────────────────────────────────
@app.get("/")
async def root():
    return {
        "name": "OmniCare AI",
        "version": "1.0.0",
        "status": "running",
        "description": "AI-powered Doctor Consultant Assistant",
    }


@app.get("/api/health")
async def health_check():
    """Health check endpoint."""
    import httpx

    ollama_status = "unknown"
    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            resp = await client.get(f"{settings.ollama_base_url}/api/tags")
            ollama_status = "connected" if resp.status_code == 200 else "error"
    except Exception:
        ollama_status = "disconnected"

    return {
        "status": "healthy",
        "ollama": ollama_status,
        "model": settings.ollama_model,
        "environment": settings.app_env,
    }
