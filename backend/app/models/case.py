"""Case ORM model for digital forensics investigations."""
from __future__ import annotations

import uuid
from datetime import datetime
import sqlalchemy as sa
from sqlalchemy.orm import relationship
from app.core.database import Base


class Case(Base):
    """Forensic investigation case model."""

    __tablename__ = "cases"

    id = sa.Column(
        sa.String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
        doc="Unique UUID for forensic case",
    )
    title = sa.Column(sa.String(255), nullable=False, index=True)
    description = sa.Column(sa.Text, nullable=True)
    investigator = sa.Column(sa.String(255), nullable=False, default="Lead Forensic Investigator")
    status = sa.Column(sa.String(50), nullable=False, default="OPEN", index=True)  # OPEN, IN_PROGRESS, CLOSED
    created_at = sa.Column(sa.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = sa.Column(sa.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    evidences = relationship(
        "Evidence",
        back_populates="case",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    incidents = relationship(
        "Incident",
        back_populates="case",
        cascade="all, delete-orphan",
        lazy="selectin",
    )

    def __repr__(self) -> str:
        return f"<Case id={self.id} title={self.title!r} status={self.status}>"
