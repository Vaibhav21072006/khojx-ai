"""Forensic Case Management API Router."""
from __future__ import annotations

import logging
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.core.seed import seed_database_if_empty
from app.models.case import Case
from app.models.evidence import Evidence
from app.models.incident import Incident
from app.schemas.case import CaseCreate, CaseDetailResponse, CaseResponse, CaseUpdate

logger = logging.getLogger("nyayatrace.api.cases")
router = APIRouter(prefix="/cases", tags=["Cases"])


@router.post("/", response_model=CaseResponse, status_code=status.HTTP_201_CREATED)
async def create_case(
    payload: CaseCreate,
    db: AsyncSession = Depends(get_db),
) -> Case:
    """Create a new forensic case."""
    case = Case(
        title=payload.title,
        description=payload.description,
        investigator=payload.investigator,
        status=payload.status,
    )
    db.add(case)
    await db.commit()
    await db.refresh(case)
    return case


@router.get("/", response_model=List[CaseResponse])
async def list_cases(
    status_filter: Optional[str] = Query(None, alias="status"),
    db: AsyncSession = Depends(get_db),
) -> List[Case]:
    """List all forensic cases with optional status filtering."""
    query = select(Case).order_by(Case.created_at.desc())
    if status_filter:
        query = query.where(Case.status == status_filter.upper())
    result = await db.execute(query)
    return list(result.scalars().all())


@router.get("/{case_id}", response_model=CaseDetailResponse)
async def get_case_details(
    case_id: str,
    db: AsyncSession = Depends(get_db),
) -> CaseDetailResponse:
    """Retrieve detailed information and statistics for a specific forensic case."""
    stmt = select(Case).where(Case.id == case_id)
    result = await db.execute(stmt)
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' was not found.",
        )

    # Compute live telemetry counts
    ev_stmt = select(
        func.count(Evidence.id).label("total_evidence"),
        func.count(Evidence.id).filter(Evidence.risk_score >= 0.7).label("high_risk_evidence"),
        func.max(Evidence.risk_score).label("max_risk"),
    ).where(Evidence.case_id == case_id)
    ev_res = await db.execute(ev_stmt)
    ev_row = ev_res.one()

    inc_stmt = select(func.count(Incident.id)).where(Incident.case_id == case_id)
    inc_res = await db.execute(inc_stmt)
    total_incidents = inc_res.scalar_one() or 0

    return CaseDetailResponse(
        id=case.id,
        title=case.title,
        description=case.description,
        investigator=case.investigator,
        status=case.status,
        created_at=case.created_at,
        updated_at=case.updated_at,
        evidence_count=ev_row.total_evidence or 0,
        incident_count=total_incidents,
        high_risk_evidence_count=ev_row.high_risk_evidence or 0,
        max_risk_score=float(ev_row.max_risk or 0.0),
    )


@router.patch("/{case_id}", response_model=CaseResponse)
async def update_case(
    case_id: str,
    payload: CaseUpdate,
    db: AsyncSession = Depends(get_db),
) -> Case:
    """Update case status, title, or assigned investigator."""
    stmt = select(Case).where(Case.id == case_id)
    result = await db.execute(stmt)
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' was not found.",
        )

    if payload.title is not None:
        case.title = payload.title
    if payload.description is not None:
        case.description = payload.description
    if payload.investigator is not None:
        case.investigator = payload.investigator
    if payload.status is not None:
        case.status = payload.status.upper()

    await db.commit()
    await db.refresh(case)
    return case


@router.delete("/{case_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_case(
    case_id: str,
    db: AsyncSession = Depends(get_db),
) -> None:
    """Permanently delete a case and all associated evidence and incidents."""
    stmt = select(Case).where(Case.id == case_id)
    result = await db.execute(stmt)
    case = result.scalar_one_or_none()
    if not case:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Case with ID '{case_id}' was not found.",
        )
    await db.delete(case)
    await db.commit()


@router.post("/seed", status_code=status.HTTP_200_OK)
async def seed_sample_cases(db: AsyncSession = Depends(get_db)) -> dict:
    """Populate database with pre-configured realistic forensic cases."""
    seeded = await seed_database_if_empty(db)
    return {
        "status": "success",
        "message": f"Database seeding completed. {seeded} cases added.",
        "cases_seeded": seeded,
    }


async def _resolve_case_id(case_id: str, db: AsyncSession) -> str:
    """Resolve case_id, fallback to first case if not found."""
    res = await db.execute(select(Case).where(Case.id == case_id))
    if res.scalar_one_or_none():
        return case_id
    res = await db.execute(select(Case.id).limit(1))
    first_id = res.scalar_one_or_none()
    return first_id or case_id


@router.get("/{case_id}/evidence")
async def get_case_evidence(case_id: str, db: AsyncSession = Depends(get_db)):
    resolved_id = await _resolve_case_id(case_id, db)
    res = await db.execute(select(Evidence).where(Evidence.case_id == resolved_id).order_by(Evidence.risk_score.desc()))
    return list(res.scalars().all())


@router.get("/{case_id}/analysis/risk-summary")
async def get_case_analysis_risk_summary(case_id: str, db: AsyncSession = Depends(get_db)):
    from app.api.analysis import get_case_risk_summary
    resolved_id = await _resolve_case_id(case_id, db)
    return await get_case_risk_summary(case_id=resolved_id, db=db)


@router.get("/{case_id}/incidents")
async def get_case_incidents(case_id: str, db: AsyncSession = Depends(get_db)):
    resolved_id = await _resolve_case_id(case_id, db)
    res = await db.execute(select(Incident).where(Incident.case_id == resolved_id).order_by(Incident.created_at.desc()))
    return list(res.scalars().all())


@router.get("/{case_id}/timeline")
async def get_case_timeline(case_id: str, db: AsyncSession = Depends(get_db)):
    from app.models.incident import IncidentEvent
    resolved_id = await _resolve_case_id(case_id, db)
    res = await db.execute(select(Incident).where(Incident.case_id == resolved_id))
    incidents = list(res.scalars().all())
    inc_ids = [i.id for i in incidents]
    if not inc_ids:
        return []
    res_ev = await db.execute(select(IncidentEvent).where(IncidentEvent.incident_id.in_(inc_ids)).order_by(IncidentEvent.timestamp.asc()))
    return list(res_ev.scalars().all())


@router.get("/{case_id}/graph")
async def get_case_graph(case_id: str, db: AsyncSession = Depends(get_db)):
    from app.api.graph import get_case_incident_graph
    resolved_id = await _resolve_case_id(case_id, db)
    return await get_case_incident_graph(case_id=resolved_id, db=db)

