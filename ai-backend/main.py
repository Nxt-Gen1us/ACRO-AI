"""
TalentMatch AI — Phase 1: Multi-Format Resume Parser
FastAPI application entry point
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from api.routes import router
from api.taxonomy_routes import router as taxonomy_router
from api.matching_routes import router as matching_router
from api.orchestrator_routes import router as orchestrator_router

app = FastAPI(
    title="TalentMatch AI — Resume Parser",
    description="Phase 1: Multi-Agent Resume Parsing API. Supports PDF, DOCX, and TXT.",
    version="1.0.0",
    docs_url="/docs",       # Swagger UI
    redoc_url="/redoc",     # ReDoc UI
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:8080", "http://localhost:3001", "*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(router, prefix="/api/v1")
app.include_router(taxonomy_router, prefix="/api/v1/agent2")
app.include_router(matching_router, prefix="/api/v1/agent3")
app.include_router(orchestrator_router, prefix="/api/v1/orchestrate")

@app.get("/")
def root():
    return {
        "service": "TalentMatch AI",
        "phase":   "1 - Resume Parser Agent",
        "docs":    "http://localhost:8000/docs",
        "health":  "http://localhost:8000/api/v1/health",
    }
