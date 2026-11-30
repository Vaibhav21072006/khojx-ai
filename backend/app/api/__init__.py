"""API package init — exports all routers."""
from __future__ import annotations

from app.api import analysis, cases, evidence, gemini, graph, incidents, reports

# Support both names
gemini_router = gemini

__all__ = [
    "analysis",
    "cases",
    "evidence",
    "gemini",
    "gemini_router",
    "graph",
    "incidents",
    "reports",
]
