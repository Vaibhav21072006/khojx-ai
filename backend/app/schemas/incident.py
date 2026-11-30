"""Pydantic schemas for Incidents and Timeline Events."""
from __future__ import annotations

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict, Field
from app.models.incident import IncidentStatus, SeverityLevel


class IncidentEventBase(BaseModel):
    """Base fields for an incident timeline event."""

    event_type: str = Field(..., max_length=100, description="e.g. AUTH_FAILURE, PRIV_ESC, DATA_EXFIL")
    description: str = Field(..., description="Chronological log description")
    timestamp: Optional[datetime] = Field(default_factory=datetime.utcnow)
    evidence_ids: List[str] = Field(default_factory=list, description="Associated evidence IDs")
    actor: Optional[str] = Field(None, max_length=255, description="Suspect user or process")
    target: Optional[str] = Field(None, max_length=255, description="Target host, IP, or file")


class IncidentEventCreate(IncidentEventBase):
    """Schema for adding an event to an existing incident."""

    incident_id: str


class IncidentEventResponse(IncidentEventBase):
    """Response schema for an incident timeline event."""

    id: str
    incident_id: str
    timestamp: datetime
    evidence_ids: List[str] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class IncidentBase(BaseModel):
    """Base fields for an incident record."""

    title: str = Field(..., min_length=1, max_length=255)
    description: str
    severity: Optional[str] = Field(default="MEDIUM")
    status: Optional[str] = Field(default="OPEN")


class IncidentCreate(IncidentBase):
    """Schema for creating a new incident within a case."""

    case_id: str
    initial_events: Optional[List[IncidentEventBase]] = None


class IncidentUpdate(BaseModel):
    """Schema for updating incident status or severity."""

    title: Optional[str] = None
    description: Optional[str] = None
    severity: Optional[str] = None
    status: Optional[str] = None


class IncidentResponse(IncidentBase):
    """Response schema for an incident."""

    id: str
    case_id: str
    created_at: datetime
    updated_at: datetime
    events: Optional[List[IncidentEventResponse]] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)
