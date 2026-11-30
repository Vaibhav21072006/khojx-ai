"""Forensic PDF Report Generation and Export API Router."""
from __future__ import annotations

import logging
from fastapi import APIRouter, Depends, HTTPException, Response, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.case import Case
from app.models.evidence import Evidence
from app.models.incident import Incident
from app.services.report_svc import generate_report

logger = logging.getLogger("nyayatrace.api.reports")
router = APIRouter(prefix="/reports", tags=["Forensic Reports"])


@router.get("/{case_id}", status_code=status.HTTP_200_OK)
async def download_case_pdf_report(
    case_id: str,
    db: AsyncSession = Depends(get_db),
) -> Response:
    """Generate and download a high-impact, NIST-compliant digital forensics PDF report."""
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

    try:
        pdf_bytes = generate_report(
            case=case,
            evidences=evidences,
            incidents=incidents,
        )
    except Exception as exc:
        logger.error("Failed to generate PDF report: %s", exc, exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Report generation error: {str(exc)}",
        )

    safe_title = "".join(c for c in case.title if c.isalnum() or c in ("-", "_")).rstrip()
    filename = f"Khoj_{safe_title[:30]}_{case_id[:8]}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-cache, no-store, must-revalidate",
            "Pragma": "no-cache",
            "Expires": "0",
        },
    )
