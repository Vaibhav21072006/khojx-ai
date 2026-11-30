"""Incident and IncidentEvent ORM models for security correlation."""
from __future__ import annotations

import enum
import uuid
from datetime import datetime
import sqlalchemy as sa
from sqlalchemy.orm import relationship
from app.core.database import Base


class SeverityLevel(str, enum.Enum):
    """Forensic severity ratings."""

    LOW = "LOW"
    MEDIUM = "MEDIUM"
    HIGH = "HIGH"
    CRITICAL = "CRITICAL"


class IncidentStatus(str, enum.Enum):
    """Lifecycle status of an investigation incident."""

    OPEN = "OPEN"
    IN_PROGRESS = "IN_PROGRESS"
    CLOSED = "CLOSED"


class Incident(Base):
    """Correlated security incident within a forensic case."""

    __tablename__ = "incidents"

    id = sa.Column(
        sa.String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )
    title = sa.Column(sa.String(255), nullable=False, index=True)
    description = sa.Column(sa.Text, nullable=False)
    severity = sa.Column(
        sa.String(50),
        nullable=False,
        default=SeverityLevel.MEDIUM.value,
        index=True,
    )
    status = sa.Column(
        sa.String(50),
        nullable=False,
        default=IncidentStatus.OPEN.value,
        index=True,
    )
    case_id = sa.Column(
        sa.String(36),
        sa.ForeignKey("cases.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    created_at = sa.Column(sa.DateTime, default=datetime.utcnow, nullable=False)
    updated_at = sa.Column(sa.DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    # Relationships
    case = relationship("Case", back_populates="incidents")
    events = relationship(
        "IncidentEvent",
        back_populates="incident",
        cascade="all, delete-orphan",
        lazy="selectin",
        order_by="IncidentEvent.timestamp",
    )

    def __repr__(self) -> str:
        return f"<Incident id={self.id} title={self.title!r} severity={self.severity} status={self.status}>"


class IncidentEvent(Base):
    """Individual correlated timeline event belonging to an Incident."""

    __tablename__ = "incident_events"

    id = sa.Column(
        sa.String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
        index=True,
    )
    incident_id = sa.Column(
        sa.String(36),
        sa.ForeignKey("incidents.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    event_type = sa.Column(sa.String(100), nullable=False, index=True)
    description = sa.Column(sa.Text, nullable=False)
    timestamp = sa.Column(sa.DateTime, default=datetime.utcnow, nullable=False, index=True)
    evidence_ids = sa.Column(sa.JSON, default=list, nullable=False)  # List of UUID strings
    actor = sa.Column(sa.String(255), nullable=True, index=True)
    target = sa.Column(sa.String(255), nullable=True, index=True)

    # Relationship to parent incident
    incident = relationship("Incident", back_populates="events")

    def __repr__(self) -> str:
        return f"<IncidentEvent id={self.id} event_type={self.event_type!r} timestamp={self.timestamp}>"
