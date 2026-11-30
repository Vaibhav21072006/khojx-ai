"""Pydantic schemas for the Forensic Knowledge Graph."""
from __future__ import annotations

import enum
import uuid
from typing import Any, Dict, List, Optional, Union
from pydantic import BaseModel, Field


class NodeType(str, enum.Enum):
    """Categorized entities in the forensic relationship graph."""

    EVIDENCE = "EVIDENCE"
    USER = "USER"
    IP_ADDRESS = "IP_ADDRESS"
    DEVICE = "DEVICE"
    INCIDENT = "INCIDENT"


class EdgeRelationship(str, enum.Enum):
    """Forensic associations between entities."""

    ACCESSED_BY = "ACCESSED_BY"
    TRIGGERED = "TRIGGERED"
    LINKED_TO = "LINKED_TO"
    ORIGINATED_FROM = "ORIGINATED_FROM"
    COMMUNICATED_WITH = "COMMUNICATED_WITH"
    TARGETED = "TARGETED"
    CONTAINS_IP = "CONTAINS_IP"
    ACCESSED = "ACCESSED"


class GraphNode(BaseModel):
    """Node representing an entity or artifact in the investigation."""

    id: str = Field(..., description="Unique node identifier")
    label: str = Field(..., description="Display label (e.g. IP, username, filename)")
    type: Union[NodeType, str] = Field(..., description="Entity category")
    risk_score: float = Field(0.0, ge=0.0, le=1.0, description="Risk level (0.0 to 1.0)")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Additional context attributes")


class GraphEdge(BaseModel):
    """Directed edge representing correlation or flow between two nodes."""

    id: Optional[str] = Field(default_factory=lambda: str(uuid.uuid4())[:8], description="Unique edge identifier")
    source: str = Field(..., description="Source node ID")
    target: str = Field(..., description="Target node ID")
    relationship: Union[EdgeRelationship, str] = Field(..., description="Semantic relationship")
    weight: float = Field(1.0, ge=0.0, description="Correlation strength / confidence weight")
    metadata: Dict[str, Any] = Field(default_factory=dict)


class GraphData(BaseModel):
    """Complete graph structure for UI visualization."""

    nodes: List[GraphNode] = Field(default_factory=list)
    edges: List[GraphEdge] = Field(default_factory=list)
    summary: Dict[str, Any] = Field(default_factory=dict)
