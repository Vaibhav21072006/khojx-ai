"""Khoj AI — Digital Forensics Framework Main FastAPI Application."""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager
from typing import AsyncGenerator
from fastapi import FastAPI, status
from fastapi.middleware.cors import CORSMiddleware
from app.api import (
    analysis,
    cases,
    evidence,
    gemini,
    graph,
    incidents,
    reports,
)
from app.core.config import settings
from app.core.database import AsyncSessionLocal, init_db
from app.core.seed import seed_database_if_empty
from app.services.gemini_svc import init_gemini

# Configure structured logging
logging.basicConfig(
    level=getattr(logging, settings.LOG_LEVEL.upper(), logging.INFO),
    format="%(asctime)s | %(levelname)-8s | %(name)s : %(message)s",
)
logger = logging.getLogger("nyayatrace.main")


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """Application lifecycle manager for database initialization and service warmup."""
    logger.info("Initializing Khoj AI Backend...")

    # 1. Initialize Database Tables
    await init_db()

    # 2. Seed realistic forensic demonstration dataset if empty
    async with AsyncSessionLocal() as session:
        try:
            seeded = await seed_database_if_empty(session)
            if seeded > 0:
                logger.info("Pre-loaded %d cyber forensic cases for immediate hackathon demonstration.", seeded)
        except Exception as seed_err:
            logger.warning("Database seed step encountered non-fatal notice: %s", seed_err)

    # 3. Warm up Gemini API
    init_gemini()

    logger.info("Khoj AI Backend started successfully on %s", settings.ENVIRONMENT)
    yield
    logger.info("Shutting down Khoj AI Backend...")


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description=(
        "Khoj AI is an AI-powered digital forensics and incident investigation framework. "
        "It provides automated log ingestion, cryptographic SHA-256 integrity verification, "
        "natural language threat extraction (spaCy), scikit-learn anomaly detection, "
        "interactive forensic relationship graph reconstruction, and Gemini-powered forensic copilot analysis."
    ),
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc",
)

# Enable CORS for frontend UI (e.g. Next.js / React on localhost:3000, Vite on 5173, 5174, etc.)
origins = settings.CORS_ORIGINS if isinstance(settings.CORS_ORIGINS, list) else ["*"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins if origins != ["*"] else ["*"],
    allow_origin_regex=r"^https?://(localhost|127\.0\.0\.1)(:\d+)?$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API Routers under /api/v1
api_prefix = settings.API_V1_STR
app.include_router(cases.router, prefix=api_prefix)
app.include_router(evidence.router, prefix=api_prefix)
app.include_router(incidents.router, prefix=api_prefix)
app.include_router(analysis.router, prefix=api_prefix)
app.include_router(gemini.router, prefix=api_prefix)
app.include_router(graph.router, prefix=api_prefix)
app.include_router(reports.router, prefix=api_prefix)


@app.get("/", tags=["Health"])
async def root():
    """Root metadata and framework status."""
    return {
        "framework": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "OPERATIONAL",
        "docs_url": "/docs",
        "api_v1": settings.API_V1_STR,
    }


@app.get("/health", tags=["Health"], status_code=status.HTTP_200_OK)
async def health_check():
    """Health check endpoint for container orchestrators and monitoring probes."""
    return {
        "status": "healthy",
        "service": "Khoj AI Backend",
        "database": "connected",
        "environment": settings.ENVIRONMENT,
    }
