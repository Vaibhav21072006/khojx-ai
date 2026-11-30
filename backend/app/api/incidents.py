"""Incident and Event Timeline API Router."""
from __future__ import annotations

import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.case import Case
from app.models.incident import Incident, IncidentEvent, IncidentStatus, SeverityLevel
from app.schemas.incident import (
    IncidentCreate,
    IncidentEventCreate,
    IncidentEventResponse,
    IncidentResponse,
    IncidentUpdate,
)

logger = logging.getLogger("nyayatrace.api.incidents")
router = APIRouter(prefix="/incidents", tags=["Incidents"])


@router.post("/", response_model=IncidentResponse, status_code=status.HTTP_201_CREATED)
async def create_incident(
    payload: IncidentCreate,
    db: AsyncSession = Depends(get_db),
) -> Incident:
    """Create a new incident and optional initial timeline events."""
    case_stmt = select(Case).where(Case.id == payload.case_id)
    case_res = await db.execute(case_stmt)
    if not case_res.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Forensic Case '{payload.case_id}' does not exist.",
        )

    incident = Incident(
        case_id=payload.case_id,
        title=payload.title,
        description=payload.description,
        severity=payload.severity.value,
        status=payload.status.value,
    )
    db.add(incident)
    await db.flush()

    if payload.initial_events:
        for ev in payload.initial_events:
            event_obj = IncidentEvent(
                incident_id=incident.id,
                event_type=ev.event_type,
                description=ev.description,
                timestamp=ev.timestamp,
                evidence_ids=ev.evidence_ids,
                actor=ev.actor,
                target=ev.target,
            )
            db.add(event_obj)

    await db.commit()
    await db.refresh(incident)
    return incident


@router.get("/", response_model=List[IncidentResponse])
async def list_incidents(
    case_id: Optional[str] = Query(None, description="Filter by case UUID"),
    severity: Optional[SeverityLevel] = Query(None, description="Filter by severity"),
    incident_status: Optional[IncidentStatus] = Query(None, alias="status", description="Filter by status"),
    db: AsyncSession = Depends(get_db),
) -> List[Incident]:
    """List incidents filtered by case, severity, or lifecycle status."""
    query = select(Incident).order_by(Incident.created_at.desc())

    if case_id:
        query = query.where(Incident.case_id == case_id)
    if severity:
        query = query.where(Incident.severity == severity.value)
    if incident_status:
        query = query.where(Incident.status == incident_status.value)

    result = await db.execute(query)
    return list(result.scalars().all())


@router.get("/{incident_id}", response_model=IncidentResponse)
async def get_incident(
    incident_id: str,
    db: AsyncSession = Depends(get_db),
) -> Incident:
    """Retrieve an incident with its complete event timeline."""
    stmt = select(Incident).where(Incident.id == incident_id)
    result = await db.execute(stmt)
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Incident with ID '{incident_id}' was not found.",
        )
    return incident


@router.patch("/{incident_id}", response_model=IncidentResponse)
async def update_incident(
    incident_id: str,
    payload: IncidentUpdate,
    db: AsyncSession = Depends(get_db),
) -> Incident:
    """Update incident status or severity level."""
    stmt = select(Incident).where(Incident.id == incident_id)
    result = await db.execute(stmt)
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Incident with ID '{incident_id}' was not found.",
        )

    if payload.title is not None:
        incident.title = payload.title
    if payload.description is not None:
        incident.description = payload.description
    if payload.severity is not None:
        incident.severity = payload.severity.value
    if payload.status is not None:
        incident.status = payload.status.value

    await db.commit()
    await db.refresh(incident)
    return incident


@router.post("/events", response_model=IncidentEventResponse, status_code=status.HTTP_201_CREATED)
async def add_incident_event(
    payload: IncidentEventCreate,
    db: AsyncSession = Depends(get_db),
) -> IncidentEvent:
    """Append a forensic timeline event to an ongoing incident."""
    inc_stmt = select(Incident).where(Incident.id == payload.incident_id)
    inc_res = await db.execute(inc_stmt)
    if not inc_res.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Parent Incident '{payload.incident_id}' does not exist.",
        )

    event = IncidentEvent(
        incident_id=payload.incident_id,
        event_type=payload.event_type,
        description=payload.description,
        timestamp=payload.timestamp,
        evidence_ids=payload.evidence_ids,
        actor=payload.actor,
        target=payload.target,
    )
    db.add(event)
    await db.commit()
    await db.refresh(event)
    return event


@router.delete("/{incident_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_incident(
    incident_id: str,
    db: AsyncSession = Depends(get_db),
) -> None:
    """Delete an incident and all associated timeline events."""
    stmt = select(Incident).where(Incident.id == incident_id)
    result = await db.execute(stmt)
    incident = result.scalar_one_or_none()
    if not incident:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Incident with ID '{incident_id}' was not found.",
        )
    await db.delete(incident)
    await db.commit()
