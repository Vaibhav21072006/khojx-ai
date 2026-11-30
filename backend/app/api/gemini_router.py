"""Gemini AI chat router."""
from __future__ import annotations

from typing import List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.database import get_db
from app.core.config import settings
from app.models.evidence import Evidence
from app.models.case import Case
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.gemini_svc import ask_investigator, get_case_summary

router = APIRouter()


@router.post("/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest, db: AsyncSession = Depends(get_db)):
    """Send a message to the Gemini-powered investigation assistant."""
    if not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=503, detail="Gemini API key not configured")

    # Load evidence context
    ev_result = await db.execute(
        select(Evidence).where(Evidence.case_id == payload.case_id).order_by(Evidence.risk_score.desc()).limit(10)
    )
    evidences = ev_result.scalars().all()

    case_result = await db.execute(select(Case).where(Case.id == payload.case_id))
    case = case_result.scalar_one_or_none()

    evidence_context = [
        {
            "id": e.id,
            "filename": e.filename,
            "source": e.source,
            "risk_score": e.risk_score,
            "entities": e.nlp_entities,
            "content_preview": e.content[:500],
        }
        for e in evidences
    ]

    response = await ask_investigator(
        question=payload.messages[-1].content if payload.messages else "",
        evidence_context=evidence_context,
        chat_history=payload.messages[:-1],
        case_title=case.title if case else "Unknown Case",
        api_key=settings.GEMINI_API_KEY,
    )
    return response


@router.get("/summary/{case_id}")
async def case_summary(case_id: str, db: AsyncSession = Depends(get_db)):
    """Generate an AI summary of the entire case."""
    if not settings.GEMINI_API_KEY:
        raise HTTPException(status_code=503, detail="Gemini API key not configured")

    ev_result = await db.execute(select(Evidence).where(Evidence.case_id == case_id))
    evidences = ev_result.scalars().all()

    case_result = await db.execute(select(Case).where(Case.id == case_id))
    case = case_result.scalar_one_or_none()

    summary = await get_case_summary(
        case={"id": case_id, "title": case.title if case else "Unknown", "description": case.description if case else ""},
        evidences=[{"id": e.id, "filename": e.filename, "source": e.source, "risk_score": e.risk_score, "entities": e.nlp_entities} for e in evidences],
        api_key=settings.GEMINI_API_KEY,
    )
    return summary
