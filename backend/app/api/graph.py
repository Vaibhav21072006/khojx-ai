"""Forensic Graph Intelligence API Router."""
from __future__ import annotations

import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.case import Case
from app.models.evidence import Evidence
from app.models.incident import Incident
from app.schemas.graph import GraphData
from app.services.graph_svc import build_incident_graph

logger = logging.getLogger("nyayatrace.api.graph")
router = APIRouter(prefix="/graph", tags=["Knowledge Graph"])


@router.get("/{case_id}", response_model=GraphData, status_code=status.HTTP_200_OK)
async def get_case_incident_graph(
    case_id: str,
    db: AsyncSession = Depends(get_db),
) -> GraphData:
    """Construct and return the complete interactive correlation graph for a forensic case."""
    case_stmt = select(Case).where(Case.id == case_id)
    case_res = await db.execute(case_stmt)
    case = case_res.scalar_one_or_none()
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Forensic Case with ID '{case_id}' was not found.",
        )

    ev_stmt = select(Evidence).where(Evidence.case_id == case_id)
    ev_res = await db.execute(ev_stmt)
    evidences = list(ev_res.scalars().all())

    inc_stmt = select(Incident).where(Incident.case_id == case_id)
    inc_res = await db.execute(inc_stmt)
    incidents = list(inc_res.scalars().all())

    # Build graph
    graph_data = build_incident_graph(evidences, incidents)
    return graph_data
