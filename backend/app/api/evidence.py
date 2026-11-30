"""Evidence Ingestion, Cryptographic Verification, and Retrieval API Router."""
from __future__ import annotations

import logging
import os
import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, UploadFile, status
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.models.case import Case
from app.models.evidence import Evidence, EvidenceSource, FileType
from app.schemas.evidence import (
    EvidenceAnalysis,
    EvidenceResponse,
    EvidenceVerifyResponse,
    IngestLogRequest,
)
from app.services.integrity import (
    build_merkle_tree,
    chunk_data,
    compute_hash,
    verify_evidence_bytes,
)
from app.services.nlp_engine import compute_risk_score, detect_patterns, extract_entities

logger = logging.getLogger("nyayatrace.api.evidence")
router = APIRouter(prefix="/evidence", tags=["Evidence"])

STORAGE_ROOT = (
    "/tmp/storage/evidence"
    if os.environ.get("VERCEL")
    else os.path.abspath(
        os.path.join(os.path.dirname(__file__), "..", "..", "storage", "evidence")
    )
)


def _save_raw_evidence(case_id: str, evidence_id: str, filename: str, content_bytes: bytes) -> str:
    """Save raw evidence bytes immutably to dedicated local forensic storage."""
    case_dir = os.path.join(STORAGE_ROOT, case_id)
    os.makedirs(case_dir, exist_ok=True)
    safe_filename = os.path.basename(filename).replace(" ", "_")
    stored_path = os.path.join(case_dir, f"{evidence_id}_{safe_filename}")
    with open(stored_path, "wb") as f:
        f.write(content_bytes)
    return stored_path


@router.post("/upload", response_model=EvidenceResponse, status_code=status.HTTP_201_CREATED)
async def upload_evidence(
    case_id: str = Form(..., description="Target case UUID"),
    source: EvidenceSource = Form(default=EvidenceSource.AUTH_LOG),
    file_type: FileType = Form(default=FileType.LOG),
    uploaded_by: str = Form(default="Forensic Specialist"),
    file: UploadFile = File(..., description="Evidence log, pcap, or document"),
    db: AsyncSession = Depends(get_db),
) -> Evidence:
    """Upload digital evidence artifact, compute SHA-256 and Merkle DAG seal, run NLP, and store."""
    # Validate case existence
    case_stmt = select(Case).where(Case.id == case_id)
    case_res = await db.execute(case_stmt)
    if not case_res.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Forensic Case '{case_id}' does not exist.",
        )

    # 1. Read actual uploaded file bytes on the backend
    content_bytes = await file.read()
    filename = file.filename or "uploaded_artifact.log"
    evidence_id = str(uuid.uuid4())

    # 2. Calculate SHA-256 from actual uploaded file bytes
    sealed_sha256 = compute_hash(content_bytes)

    # 3. Construct binary Merkle tree and calculate Merkle root
    chunks = chunk_data(content_bytes)
    merkle_tree = build_merkle_tree(chunks)
    merkle_root = merkle_tree["root"]
    merkle_proof_summary = merkle_tree["proof_summary"]

    # 4. Save raw file immutably to disk
    stored_file_path = _save_raw_evidence(case_id, evidence_id, filename, content_bytes)

    # 5. Decode text for NLP processing and preview
    try:
        content_text = content_bytes.decode("utf-8")
    except UnicodeDecodeError:
        content_text = content_bytes.decode("latin-1", errors="replace")

    # 6. Run NLP entity extraction & pattern detection
    entities = extract_entities(content_text)
    patterns = detect_patterns(content_text)
    risk = compute_risk_score(entities, patterns)

    evidence = Evidence(
        id=evidence_id,
        case_id=case_id,
        filename=filename,
        file_type=file_type.value,
        source=source.value,
        content=content_text,
        sha256_hash=sealed_sha256,
        original_sealed_hash=sealed_sha256,
        merkle_root=merkle_root,
        merkle_proof=merkle_proof_summary,
        file_path=stored_file_path,
        integrity_status="INTEGRITY_VERIFIED",
        is_tampered=False,
        tamper_details=None,
        risk_score=risk,
        nlp_entities=entities,
        uploaded_by=uploaded_by,
    )
    db.add(evidence)
    await db.commit()
    await db.refresh(evidence)
    return evidence


@router.post("/ingest-log", response_model=EvidenceResponse, status_code=status.HTTP_201_CREATED)
async def ingest_log(
    payload: IngestLogRequest,
    db: AsyncSession = Depends(get_db),
) -> Evidence:
    """Ingest raw log text payload via JSON without uploading a file."""
    case_stmt = select(Case).where(Case.id == payload.case_id)
    case_res = await db.execute(case_stmt)
    if not case_res.scalar_one_or_none():
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Forensic Case '{payload.case_id}' does not exist.",
        )

    content_bytes = payload.content.encode("utf-8")
    evidence_id = str(uuid.uuid4())
    sealed_sha256 = compute_hash(content_bytes)

    chunks = chunk_data(content_bytes)
    merkle_tree = build_merkle_tree(chunks)
    merkle_root = merkle_tree["root"]
    merkle_proof_summary = merkle_tree["proof_summary"]

    filename = payload.filename or f"ingested_{evidence_id[:8]}.log"
    stored_file_path = _save_raw_evidence(payload.case_id, evidence_id, filename, content_bytes)

    entities = extract_entities(payload.content)
    patterns = detect_patterns(payload.content)
    risk = compute_risk_score(entities, patterns)

    evidence = Evidence(
        id=evidence_id,
        case_id=payload.case_id,
        filename=filename,
        file_type=payload.file_type.value if hasattr(payload.file_type, "value") else str(payload.file_type),
        source=payload.source.value if hasattr(payload.source, "value") else str(payload.source),
        content=payload.content,
        sha256_hash=sealed_sha256,
        original_sealed_hash=sealed_sha256,
        merkle_root=merkle_root,
        merkle_proof=merkle_proof_summary,
        file_path=stored_file_path,
        integrity_status="INTEGRITY_VERIFIED",
        is_tampered=False,
        tamper_details=None,
        risk_score=risk,
        nlp_entities=entities,
        uploaded_by=payload.uploaded_by,
    )
    db.add(evidence)
    await db.commit()
    await db.refresh(evidence)
    return evidence


@router.get("/", response_model=List[EvidenceResponse])
async def list_evidence(
    case_id: Optional[str] = Query(None, description="Filter by case UUID"),
    source: Optional[EvidenceSource] = Query(None, description="Filter by evidence source"),
    risk_score_min: Optional[float] = Query(None, ge=0.0, le=1.0, description="Minimum risk score threshold"),
    db: AsyncSession = Depends(get_db),
) -> List[Evidence]:
    """List forensic evidence artifacts matching specified filter parameters."""
    query = select(Evidence).order_by(Evidence.risk_score.desc(), Evidence.uploaded_at.desc())

    if case_id:
        query = query.where(Evidence.case_id == case_id)
    if source:
        query = query.where(Evidence.source == source.value)
    if risk_score_min is not None:
        query = query.where(Evidence.risk_score >= risk_score_min)

    result = await db.execute(query)
    return list(result.scalars().all())


@router.get("/{evidence_id}", response_model=EvidenceResponse)
async def get_evidence(
    evidence_id: str,
    db: AsyncSession = Depends(get_db),
) -> Evidence:
    """Retrieve full details of a specific evidence record."""
    stmt = select(Evidence).where(Evidence.id == evidence_id)
    result = await db.execute(stmt)
    evidence = result.scalar_one_or_none()
    if not evidence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Evidence with ID '{evidence_id}' was not found.",
        )
    return evidence


@router.get("/{evidence_id}/analysis", response_model=EvidenceAnalysis)
async def get_evidence_analysis(
    evidence_id: str,
    db: AsyncSession = Depends(get_db),
) -> EvidenceAnalysis:
    """Retrieve forensic analysis breakdown including patterns, entities, and MITRE techniques."""
    stmt = select(Evidence).where(Evidence.id == evidence_id)
    result = await db.execute(stmt)
    evidence = result.scalar_one_or_none()
    if not evidence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Evidence with ID '{evidence_id}' was not found.",
        )

    patterns = detect_patterns(evidence.content)
    mitre_techs = [p.get("technique") for p in patterns if p.get("technique")]

    return EvidenceAnalysis(
        evidence_id=evidence.id,
        filename=evidence.filename,
        source=evidence.source,
        risk_score=evidence.risk_score,
        entities_extracted=evidence.nlp_entities or {},
        suspicious_patterns=patterns,
        mitre_techniques=sorted(list(set(mitre_techs))),
    )


async def _execute_verification(
    evidence: Evidence,
    candidate_bytes: Optional[bytes],
    db: AsyncSession,
) -> EvidenceVerifyResponse:
    """Execute cryptographic verification against the evidence record's immutable sealed hash and Merkle root."""
    sealed_hash = evidence.original_sealed_hash or evidence.sha256_hash
    sealed_merkle = evidence.merkle_root

    # Backfill merkle_root if this is an older record created before Merkle DAG engine
    if not sealed_merkle:
        base_bytes = evidence.content.encode("utf-8", errors="replace")
        sealed_merkle = build_merkle_tree(chunk_data(base_bytes))["root"]
        evidence.merkle_root = sealed_merkle
        evidence.original_sealed_hash = sealed_hash
        await db.commit()

    # Determine bytes to test
    if candidate_bytes is not None:
        bytes_to_verify = candidate_bytes
    elif evidence.file_path and os.path.exists(evidence.file_path):
        with open(evidence.file_path, "rb") as f:
            bytes_to_verify = f.read()
    else:
        bytes_to_verify = evidence.content.encode("utf-8", errors="replace")

    # Run cryptographic verification
    report = verify_evidence_bytes(bytes_to_verify, sealed_hash, sealed_merkle)
    is_valid = report["is_valid"]
    is_tampered = report["is_tampered"]

    # Update tamper status on the evidence record without overwriting original_sealed_hash
    evidence.is_tampered = is_tampered
    evidence.integrity_status = "INTEGRITY_VERIFIED" if is_valid else "TAMPER_DETECTED"
    evidence.tamper_details = report["tamper_details"]
    if is_tampered:
        evidence.risk_score = 1.0  # Elevate risk on integrity violation

    await db.commit()
    await db.refresh(evidence)

    chain_status = (
        f"Khoj-Merkle-DAG-v2 // Root: {sealed_merkle[:16]}... // "
        f"{'CHAIN_OF_CUSTODY_INTACT' if is_valid else 'INTEGRITY_FAILED'}"
    )

    return EvidenceVerifyResponse(
        evidence_id=evidence.id,
        filename=evidence.filename,
        stored_hash=sealed_hash,
        computed_hash=report["computed_hash"],
        stored_merkle_root=sealed_merkle,
        computed_merkle_root=report["computed_merkle_root"],
        is_tampered=is_tampered,
        is_valid=is_valid,
        integrity_status="INTEGRITY_VERIFIED" if is_valid else "TAMPER_DETECTED",
        tamper_details=report["tamper_details"],
        cryptographic_chain=chain_status,
        verified_at=datetime.utcnow(),
    )


@router.post("/{evidence_id}/verify", response_model=EvidenceVerifyResponse)
async def verify_evidence_integrity(
    evidence_id: str,
    file: Optional[UploadFile] = File(None, description="Optional candidate file to verify against this sealed record"),
    db: AsyncSession = Depends(get_db),
) -> EvidenceVerifyResponse:
    """Verify evidence integrity.

    If a candidate file is uploaded, verifies candidate bytes against the record's sealed hash & Merkle root.
    If no file is provided, verifies stored file bytes against the sealed record.
    Never overwrites the original sealed hash.
    """
    stmt = select(Evidence).where(Evidence.id == evidence_id)
    result = await db.execute(stmt)
    evidence = result.scalar_one_or_none()
    if not evidence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Evidence with ID '{evidence_id}' was not found.",
        )

    candidate_bytes = await file.read() if file is not None else None
    return await _execute_verification(evidence, candidate_bytes, db)


# Alias route for /verify/{evidence_id}
@router.post("/verify/{evidence_id}", response_model=EvidenceVerifyResponse)
async def verify_evidence_alias(
    evidence_id: str,
    file: Optional[UploadFile] = File(None),
    db: AsyncSession = Depends(get_db),
) -> EvidenceVerifyResponse:
    """Alias for /{evidence_id}/verify."""
    return await verify_evidence_integrity(evidence_id=evidence_id, file=file, db=db)


# GET route for quick verification check
@router.get("/{evidence_id}/verify", response_model=EvidenceVerifyResponse)
async def verify_evidence_get(
    evidence_id: str,
    db: AsyncSession = Depends(get_db),
) -> EvidenceVerifyResponse:
    """Re-verify stored evidence bytes via GET request."""
    return await verify_evidence_integrity(evidence_id=evidence_id, file=None, db=db)


@router.post("/{evidence_id}/verify-candidate", response_model=EvidenceVerifyResponse)
async def verify_candidate_file_against_record(
    evidence_id: str,
    file: UploadFile = File(..., description="Candidate file to audit against this sealed evidence record"),
    db: AsyncSession = Depends(get_db),
) -> EvidenceVerifyResponse:
    """Explicitly audit a candidate file against an existing sealed evidence record."""
    stmt = select(Evidence).where(Evidence.id == evidence_id)
    result = await db.execute(stmt)
    evidence = result.scalar_one_or_none()
    if not evidence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Evidence with ID '{evidence_id}' was not found.",
        )

    candidate_bytes = await file.read()
    return await _execute_verification(evidence, candidate_bytes, db)


@router.delete("/{evidence_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_evidence(
    evidence_id: str,
    db: AsyncSession = Depends(get_db),
) -> None:
    """Delete an evidence item."""
    stmt = select(Evidence).where(Evidence.id == evidence_id)
    result = await db.execute(stmt)
    evidence = result.scalar_one_or_none()
    if not evidence:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Evidence with ID '{evidence_id}' was not found.",
        )
    # Remove stored file if exists
    if evidence.file_path and os.path.exists(evidence.file_path):
        try:
            os.remove(evidence.file_path)
        except OSError:
            pass

    await db.delete(evidence)
    await db.commit()
