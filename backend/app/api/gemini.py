"""AI Forensic Copilot Router powered by Google Gemini Generative AI."""
from __future__ import annotations

import logging
from typing import Any, Dict
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.case import Case
from app.models.evidence import Evidence
from app.models.incident import Incident
from app.schemas.chat import ChatRequest, ChatResponse
from app.services.gemini_svc import ask_investigator, get_case_summary

logger = logging.getLogger("nyayatrace.api.ai")
router = APIRouter(prefix="/ai", tags=["Forensic AI Copilot"])


@router.post("/chat", response_model=ChatResponse, status_code=status.HTTP_200_OK)
async def chat_with_investigator(
    payload: ChatRequest,
    db: AsyncSession = Depends(get_db),
) -> ChatResponse:
    """Consult the AI Forensic Investigator on case findings, evidence correlation, and containment."""
    # Retrieve case
    case_stmt = select(Case).where(Case.id == payload.case_id)
    case_res = await db.execute(case_stmt)
    case = case_res.scalar_one_or_none()
    if not case:
        first_case_res = await db.execute(select(Case).limit(1))
        case = first_case_res.scalar_one_or_none()

    # Retrieve all evidence for the case
    target_case_id = case.id if case else payload.case_id
    ev_stmt = select(Evidence).where(Evidence.case_id == target_case_id)
    ev_res = await db.execute(ev_stmt)
    evidences = list(ev_res.scalars().all())
    if not evidences:
        all_ev_res = await db.execute(select(Evidence).limit(10))
        evidences = list(all_ev_res.scalars().all())

    # Build evidence context payload
    evidence_context = []
    for ev in evidences:
        evidence_context.append({
            "id": ev.id,
            "filename": ev.filename,
            "source": ev.source,
            "file_type": ev.file_type,
            "risk_score": ev.risk_score,
            "is_tampered": ev.is_tampered,
            "nlp_entities": ev.nlp_entities,
            "content": ev.content,
        })

    # Convert history
    history_payload = []
    if payload.history:
        for m in payload.history:
            history_payload.append({"role": m.role, "content": m.content})
    elif payload.messages and len(payload.messages) > 1:
        for m in payload.messages[:-1]:
            history_payload.append({"role": m.role, "content": m.content})

    case_metadata = {
        "title": case.title,
        "description": case.description,
        "investigator": case.investigator,
    }

    query_text = payload.get_query() or "Provide a forensic summary of this case."

    result = await ask_investigator(
        question=query_text,
        evidence_context=evidence_context,
        chat_history=history_payload,
        case_title=case.title,
        case_context=case_metadata,
    )

    return ChatResponse(
        answer=result.get("answer", "Analysis completed."),
        cited_evidence=result.get("cited_evidence", []),
        confidence=float(result.get("confidence", 0.90)),
        suggested_actions=result.get("suggested_actions", []),
        model=result.get("model", "gemini-flash-latest"),
    )


@router.get("/summary/{case_id}", status_code=status.HTTP_200_OK)
async def generate_ai_case_summary(
    case_id: str,
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    """Generate a comprehensive executive AI summary and threat assessment of the forensic case."""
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

    evidence_context = [
        {
            "id": ev.id,
            "filename": ev.filename,
            "source": ev.source,
            "risk_score": ev.risk_score,
            "is_tampered": ev.is_tampered,
            "nlp_entities": ev.nlp_entities,
            "content": ev.content,
        }
        for ev in evidences
    ]

    case_dict = {
        "id": case.id,
        "title": case.title,
        "description": case.description,
        "investigator": case.investigator,
    }

    summary_result = await get_case_summary(
        case=case_dict,
        evidences=evidence_context,
    )

    return {
        "case_id": case_id,
        "case_title": case.title,
        "executive_summary": summary_result.get("summary", ""),
        "evidence_count": len(evidences),
        "high_risk_count": summary_result.get("high_risk_count", 0),
        "model": summary_result.get("model", "gemini-flash-latest"),
    }
