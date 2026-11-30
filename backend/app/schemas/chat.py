"""Chat Pydantic schemas for AI Forensic Copilot."""
from __future__ import annotations

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field


class ChatMessage(BaseModel):
    """Forensic copilot chat message representation."""

    role: str = Field(..., description="'user', 'assistant', or 'system'")
    content: str = Field(..., description="Message text content")
    evidence_refs: Optional[List[str]] = Field(
        default_factory=list,
        description="List of cited Evidence IDs referenced in this message",
    )
    timestamp: Optional[datetime] = Field(default_factory=datetime.utcnow)


# Alias
ChatMessageItem = ChatMessage


class ChatRequest(BaseModel):
    """Payload sent by investigator asking questions about a case."""

    case_id: str = Field(..., description="Target forensic case ID")
    message: Optional[str] = Field(None, description="Investigator query")
    messages: Optional[List[ChatMessage]] = Field(
        default=None,
        description="Alternate list of messages format",
    )
    history: Optional[List[ChatMessage]] = Field(
        default_factory=list,
        description="Prior conversation turn history",
    )

    def get_query(self) -> str:
        """Extract user question from message or last messages item."""
        if self.message and self.message.strip():
            return self.message.strip()
        if self.messages:
            return self.messages[-1].content.strip()
        return ""


class ChatResponse(BaseModel):
    """Forensic copilot AI response with evidence citations and actionable advice."""

    answer: str = Field(..., description="Forensic analysis answer")
    cited_evidence: List[str] = Field(
        default_factory=list,
        description="IDs of evidence artifacts directly corroborating the answer",
    )
    confidence: float = Field(
        default=0.90,
        ge=0.0,
        le=1.0,
        description="Investigator AI confidence score between 0.0 and 1.0",
    )
    suggested_actions: List[str] = Field(
        default_factory=list,
        description="Recommended next containment, acquisition, or investigative steps",
    )
    model: str = Field(default="gemini-2.5-flash", description="AI model utilized")
    timestamp: Optional[datetime] = Field(default_factory=datetime.utcnow)
