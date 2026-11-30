"""Machine Learning Anomaly Detection and Case Risk Aggregation API Router."""
from __future__ import annotations

import logging
from typing import Any, Dict, List
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.case import Case
from app.models.evidence import Evidence
from app.models.incident import Incident
from app.services.ml_model import compute_entity_risk, detect_anomalies

logger = logging.getLogger("nyayatrace.api.analysis")
router = APIRouter(prefix="/analysis", tags=["ML Analysis & Risk"])


@router.post("/run/{case_id}", status_code=status.HTTP_200_OK)
async def run_ml_anomaly_detection(
    case_id: str,
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    """Execute IsolationForest ML anomaly detector on all digital evidence artifacts for a given case."""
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

    if not evidences:
        return {
            "case_id": case_id,
            "total_evidence": 0,
            "anomaly_results": [],
            "message": "No evidence items available in this case for anomaly modeling.",
        }

    # Run Isolation Forest
    scored_items = detect_anomalies(evidences)

    results: List[Dict[str, Any]] = []
    anomaly_threshold = 0.65

    for item in scored_items:
        eid, score = item[0], item[1]
        # Find matching evidence record to enrich payload
        match_ev = next((e for e in evidences if e.id == eid), None)
        filename = match_ev.filename if match_ev else "unknown"
        base_risk = match_ev.risk_score if match_ev else 0.0

        is_anomaly = score >= anomaly_threshold or base_risk >= 0.75

        results.append({
            "evidence_id": eid,
            "filename": filename,
            "anomaly_score": score,
            "base_risk_score": base_risk,
            "is_anomaly": is_anomaly,
            "verdict": "ANOMALOUS / THREAT INDICATOR" if is_anomaly else "NORMAL TELEMETRY",
        })

    # Sort by anomaly score descending
    results.sort(key=lambda x: x["anomaly_score"], reverse=True)

    return {
        "case_id": case_id,
        "total_evidence": len(evidences),
        "anomalies_detected": sum(1 for r in results if r["is_anomaly"]),
        "contamination_rate": 0.20,
        "results": results,
    }


@router.get("/risk-summary/{case_id}", status_code=status.HTTP_200_OK)
async def get_case_risk_summary(
    case_id: str,
    db: AsyncSession = Depends(get_db),
) -> Dict[str, Any]:
    """Retrieve multi-dimensional forensic risk distribution, top threat entities, and timeline."""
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

    # 1. Risk Distribution
    risk_distribution = {
        "critical": 0,  # 0.8 - 1.0
        "high": 0,      # 0.6 - 0.79
        "medium": 0,    # 0.3 - 0.59
        "low": 0,       # 0.0 - 0.29
    }

    tampered_evidence_count = 0
    all_ips: Dict[str, List[float]] = {}
    all_users: Dict[str, List[float]] = {}
    event_timeline: List[Dict[str, Any]] = []

    for ev in evidences:
        score = ev.risk_score
        if ev.is_tampered:
            tampered_evidence_count += 1

        if score >= 0.8:
            risk_distribution["critical"] += 1
        elif score >= 0.6:
            risk_distribution["high"] += 1
        elif score >= 0.3:
            risk_distribution["medium"] += 1
        else:
            risk_distribution["low"] += 1

        entities = ev.nlp_entities or {}
        for ip in entities.get("ips", []):
            all_ips.setdefault(ip, []).append(score)
        for user in entities.get("users", []):
            all_users.setdefault(user, []).append(score)

    # 2. Extract Timeline from Incidents
    for inc in incidents:
        for ev in (inc.events or []):
            event_timeline.append({
                "id": ev.id,
                "incident_id": inc.id,
                "incident_title": inc.title,
                "event_type": ev.event_type,
                "description": ev.description,
                "timestamp": ev.timestamp.isoformat(),
                "actor": ev.actor,
                "target": ev.target,
                "severity": inc.severity,
            })

    # Sort timeline chronologically
    event_timeline.sort(key=lambda x: x["timestamp"])

    # 3. Top Suspicious Entities
    top_suspicious_ips = []
    for ip, scores in all_ips.items():
        computed_risk = compute_entity_risk({"evidence_risks": scores})
        top_suspicious_ips.append({
            "entity": ip,
            "type": "IP_ADDRESS",
            "occurrences": len(scores),
            "risk_score": computed_risk,
        })
    top_suspicious_ips.sort(key=lambda x: x["risk_score"], reverse=True)

    top_suspicious_users = []
    for user, scores in all_users.items():
        computed_risk = compute_entity_risk({"evidence_risks": scores})
        top_suspicious_users.append({
            "entity": user,
            "type": "USER",
            "occurrences": len(scores),
            "risk_score": computed_risk,
        })
    top_suspicious_users.sort(key=lambda x: x["risk_score"], reverse=True)

    # Aggregate Overall Case Risk
    total_ev = len(evidences)
    avg_risk = sum(e.risk_score for e in evidences) / total_ev if total_ev > 0 else 0.0
    overall_case_risk = round(min(1.0, avg_risk + (0.2 if tampered_evidence_count > 0 else 0.0)), 2)

    return {
        "case_id": case_id,
        "case_title": case.title,
        "investigator": case.investigator,
        "overall_risk_score": overall_case_risk,
        "total_evidence": total_ev,
        "tampered_evidence_count": tampered_evidence_count,
        "risk_distribution": risk_distribution,
        "top_suspicious_ips": top_suspicious_ips[:5],
        "top_suspicious_users": top_suspicious_users[:5],
        "timeline_event_count": len(event_timeline),
        "timeline": event_timeline,
    }
