"""Evidence ORM model for digital artifacts, logs, and captures."""
from __future__ import annotations

import enum
import uuid
from datetime import datetime
import sqlalchemy as sa
from sqlalchemy.orm import relationship
from app.core.database import Base


class FileType(str, enum.Enum):
    """Supported digital evidence artifact types."""

    LOG = "LOG"
    PCAP = "PCAP"
    IMAGE = "IMAGE"
    DOCUMENT = "DOCUMENT"


class EvidenceSource(str, enum.Enum):
    """Categorized source origin of digital evidence."""

    AUTH_LOG = "AUTH_LOG"
    ENDPOINT = "ENDPOINT"
    NETWORK = "NETWORK"


class Evidence(Base):
    """Digital evidence artifact with forensic integrity hashes and NLP extractions."""

    __tablename__ = "evidences"

    id = sa.Column(
        sa.String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
        doc="Unique UUID for evidence record",
    )
    filename = sa.Column(sa.String(255), nullable=False, index=True)
    file_type = sa.Column(
        sa.String(50),
        nullable=False,
        default=FileType.LOG.value,
        index=True,
    )
    source = sa.Column(
        sa.String(50),
        nullable=False,
        default=EvidenceSource.AUTH_LOG.value,
        index=True,
    )
    content = sa.Column(sa.Text, nullable=False)
    sha256_hash = sa.Column(sa.String(64), nullable=False, index=True)
    original_sealed_hash = sa.Column(sa.String(64), nullable=True, index=True)
    merkle_root = sa.Column(sa.String(64), nullable=True, index=True)
    merkle_proof = sa.Column(sa.JSON, nullable=True, default=dict)
    file_path = sa.Column(sa.String(512), nullable=True)
    tamper_details = sa.Column(sa.Text, nullable=True)
    integrity_status = sa.Column(sa.String(50), nullable=False, default="INTEGRITY_VERIFIED")
    is_tampered = sa.Column(sa.Boolean, default=False, nullable=False, index=True)
    risk_score = sa.Column(sa.Float, default=0.0, nullable=False, index=True)
    nlp_entities = sa.Column(sa.JSON, default=dict, nullable=False)
    uploaded_by = sa.Column(sa.String(255), nullable=False, default="Forensic Analyst")
    uploaded_at = sa.Column(sa.DateTime, default=datetime.utcnow, nullable=False)

    case_id = sa.Column(
        sa.String(36),
        sa.ForeignKey("cases.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )

    # Relationship to Case
    case = relationship("Case", back_populates="evidences")

    def __repr__(self) -> str:
        return f"<Evidence id={self.id} filename={self.filename!r} risk={self.risk_score} tampered={self.is_tampered} status={self.integrity_status}>"
