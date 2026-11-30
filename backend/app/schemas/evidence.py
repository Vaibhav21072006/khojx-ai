"""Evidence Pydantic schemas for digital forensics artifacts."""
from __future__ import annotations

import enum
from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.models.evidence import EvidenceSource, FileType


class EvidenceBase(BaseModel):
    """Base attributes for evidence."""

    filename: str = Field(..., max_length=255)
    file_type: str = Field(default="LOG")
    source: str = Field(default="AUTH_LOG")
    uploaded_by: str = Field(default="Forensic Analyst")


class EvidenceCreate(EvidenceBase):
    """Schema for internal evidence creation."""

    case_id: str
    content: str
    sha256_hash: str
    original_sealed_hash: Optional[str] = None
    merkle_root: Optional[str] = None
    merkle_proof: Optional[Dict[str, Any]] = None
    file_path: Optional[str] = None
    is_tampered: bool = False
    integrity_status: str = "INTEGRITY_VERIFIED"
    tamper_details: Optional[str] = None
    risk_score: float = Field(default=0.0, ge=0.0, le=1.0)
    nlp_entities: Dict[str, Any] = Field(default_factory=dict)


class IngestLogRequest(BaseModel):
    """Payload schema for ingesting raw JSON logs without file upload."""

    case_id: str
    filename: Optional[str] = "ingested_log.log"
    file_type: Optional[FileType] = FileType.LOG
    source: Optional[EvidenceSource] = EvidenceSource.AUTH_LOG
    content: str = Field(..., description="Raw text content of log entries")
    uploaded_by: Optional[str] = "Automated Ingestion Pipeline"


# Alias for compatibility
EvidenceIngestPayload = IngestLogRequest


class EvidenceResponse(BaseModel):
    """Standard response schema for evidence artifacts."""

    id: str
    filename: str
    file_type: str
    source: str
    sha256_hash: str
    original_sealed_hash: Optional[str] = None
    merkle_root: Optional[str] = None
    merkle_proof: Optional[Dict[str, Any]] = None
    file_path: Optional[str] = None
    tamper_details: Optional[str] = None
    integrity_status: str = "INTEGRITY_VERIFIED"
    is_tampered: bool
    risk_score: float
    nlp_entities: Dict[str, Any]
    uploaded_by: str
    uploaded_at: datetime
    case_id: str

    model_config = ConfigDict(from_attributes=True)


class EvidenceVerifyResponse(BaseModel):
    """Response returned upon cryptographic verification of an evidence artifact."""

    evidence_id: str
    filename: str
    stored_hash: str
    computed_hash: str
    stored_merkle_root: Optional[str] = None
    computed_merkle_root: Optional[str] = None
    is_tampered: bool
    is_valid: bool
    integrity_status: str  # "INTEGRITY_VERIFIED" or "TAMPER_DETECTED"
    tamper_details: Optional[str] = None
    cryptographic_chain: str = "Khoj-Merkle-DAG-v2 // Cryptographic Chain-of-Custody Verified"
    verified_at: datetime


class EvidenceAnalysis(BaseModel):
    """Detailed forensic analysis report for an evidence item."""

    evidence_id: str
    filename: str
    source: str
    risk_score: float
    entities_extracted: Dict[str, Any]
    suspicious_patterns: List[Dict[str, Any]]
    ml_anomaly_score: Optional[float] = None
    is_anomaly: Optional[bool] = None
    mitre_techniques: List[str] = Field(default_factory=list)
