"""Database seeding utility to load sample forensic datasets."""
from __future__ import annotations

import json
import logging
from pathlib import Path
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.models.case import Case
from app.models.evidence import Evidence
from app.models.incident import Incident, IncidentEvent
from app.services.integrity import compute_hash
from app.services.nlp_engine import compute_risk_score, detect_patterns, extract_entities

logger = logging.getLogger("nyayatrace.seed")


async def seed_database_if_empty(session: AsyncSession) -> int:
    """Seed the database with sample forensic cases if no cases currently exist.

    Returns:
        Number of cases seeded.
    """
    stmt = select(Case)
    result = await session.execute(stmt)
    existing = result.scalars().first()
    if existing:
        logger.info("Database already contains cases. Skipping automatic seed.")
        return 0

    json_path = Path(__file__).resolve().parent.parent / "data" / "sample_logs.json"
    if not json_path.exists():
        logger.warning("sample_logs.json not found at %s", json_path)
        return 0

    try:
        with open(json_path, "r", encoding="utf-8") as f:
            data = json.load(f)
    except Exception as exc:
        logger.error("Failed to read sample_logs.json: %s", exc)
        return 0

    cases_data = data.get("cases", [])
    seeded_count = 0

    for c in cases_data:
        case_id = c["id"]
        case = Case(
            id=case_id,
            title=c["title"],
            description=c.get("description", ""),
            investigator=c.get("investigator", "Lead Forensic Investigator"),
            status=c.get("status", "OPEN"),
        )
        session.add(case)
        await session.flush()

        # Seed Evidences
        for ev in c.get("evidences", []):
            content = ev["content"]
            # Compute hash
            sha256 = compute_hash(content)
            is_tampered = ev.get("is_tampered", False)

            # If evidence is marked as tampered, simulate hash discrepancy
            if is_tampered and "expected_hash_override" in ev:
                sha256 = ev["expected_hash_override"]

            # Run NLP & Risk analysis
            entities = extract_entities(content)
            patterns = detect_patterns(content)
            risk = compute_risk_score(entities, patterns)

            # Boost risk if tampered
            if is_tampered:
                risk = max(risk, 0.95)

            evidence = Evidence(
                id=ev["id"],
                case_id=case_id,
                filename=ev["filename"],
                file_type=ev.get("file_type", "LOG"),
                source=ev.get("source", "AUTH_LOG"),
                content=content,
                sha256_hash=sha256,
                is_tampered=is_tampered,
                risk_score=risk,
                nlp_entities=entities,
                uploaded_by=ev.get("uploaded_by", "SOC System"),
            )
            session.add(evidence)

        # Seed Incidents
        for inc in c.get("incidents", []):
            incident = Incident(
                id=inc["id"],
                case_id=case_id,
                title=inc["title"],
                description=inc["description"],
                severity=inc.get("severity", "MEDIUM"),
                status=inc.get("status", "OPEN"),
            )
            session.add(incident)
            await session.flush()

            # Seed Incident Events
            for evt in inc.get("events", []):
                event = IncidentEvent(
                    id=evt["id"],
                    incident_id=inc["id"],
                    event_type=evt["event_type"],
                    description=evt["description"],
                    evidence_ids=evt.get("evidence_ids", []),
                    actor=evt.get("actor"),
                    target=evt.get("target"),
                )
                session.add(event)

        seeded_count += 1

    await session.commit()
    logger.info("Successfully seeded %d forensic cases into database.", seeded_count)
    return seeded_count
