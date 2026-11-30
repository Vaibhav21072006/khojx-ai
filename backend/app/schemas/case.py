"""Case Pydantic schemas for digital forensics investigations."""
from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, ConfigDict, Field


class CaseBase(BaseModel):
    """Base fields for a forensic case."""

    title: str = Field(..., min_length=1, max_length=255, description="Case title")
    description: Optional[str] = Field(None, description="Detailed case background")
    investigator: Optional[str] = Field("Lead Forensic Investigator", max_length=255)
    status: Optional[str] = Field("OPEN", description="Investigation status: OPEN, IN_PROGRESS, CLOSED")


class CaseCreate(CaseBase):
    """Schema for creating a new forensic case."""

    pass


class CaseUpdate(BaseModel):
    """Schema for updating an existing forensic case."""

    title: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    investigator: Optional[str] = None
    status: Optional[str] = None


class CaseResponse(BaseModel):
    """Standard response schema for a forensic case."""

    id: str
    title: str
    description: Optional[str] = None
    investigator: str = "Lead Forensic Investigator"
    status: str = "OPEN"
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CaseDetailResponse(CaseResponse):
    """Detailed response schema including statistics and counts."""

    evidence_count: int = 0
    incident_count: int = 0
    high_risk_evidence_count: int = 0
    max_risk_score: float = 0.0
    evidences: Optional[List[Dict[str, Any]]] = None
    incidents: Optional[List[Dict[str, Any]]] = None
