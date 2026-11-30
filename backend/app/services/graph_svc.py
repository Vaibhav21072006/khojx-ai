"""Incident graph builder — constructs node/edge graph from evidence and incidents."""
from __future__ import annotations

from typing import Any, Dict, List


def build_incident_graph(evidences: list, incidents: list) -> Dict[str, Any]:
    """Build a Cytoscape-compatible graph from case evidence and incidents."""
    nodes = []
    edges = []
    seen_nodes: set = set()

    def add_node(node_id: str, label: str, node_type: str, risk_score: float = 0.0, metadata: dict = None):
        if node_id not in seen_nodes:
            seen_nodes.add(node_id)
            nodes.append({
                "id": node_id,
                "label": label,
                "type": node_type,
                "risk_score": round(risk_score, 3),
                "metadata": metadata or {},
            })

    def add_edge(source: str, target: str, relationship: str, weight: float = 1.0):
        edges.append({"source": source, "target": target, "relationship": relationship, "weight": round(weight, 3)})

    # Add evidence nodes
    for ev in evidences:
        ev_node_id = f"ev_{ev.id[:8]}"
        add_node(ev_node_id, ev.filename, "EVIDENCE", ev.risk_score, {
            "source": ev.source,
            "sha256": ev.sha256_hash[:16] + "...",
            "is_tampered": ev.is_tampered,
            "uploaded_at": str(ev.uploaded_at),
        })

        entities = ev.nlp_entities or {}

        # Add IP address nodes
        for ip in entities.get("ips", [])[:5]:
            ip_node_id = f"ip_{ip.replace('.', '_')}"
            add_node(ip_node_id, ip, "IP_ADDRESS", min(ev.risk_score + 0.1, 1.0))
            add_edge(ev_node_id, ip_node_id, "CONTAINS_IP", ev.risk_score)

        # Add user nodes
        for user in entities.get("users", [])[:5]:
            user_node_id = f"user_{user.replace(' ', '_').lower()}"
            add_node(user_node_id, user, "USER", ev.risk_score * 0.8)
            add_edge(user_node_id, ev_node_id, "ACCESSED", ev.risk_score)

    # Add incident nodes and link to evidence
    for inc in incidents:
        inc_node_id = f"inc_{inc.id[:8]}"
        severity_risk = {"LOW": 0.2, "MEDIUM": 0.5, "HIGH": 0.8, "CRITICAL": 1.0}
        add_node(inc_node_id, inc.title, "INCIDENT", severity_risk.get(inc.severity, 0.5), {
            "severity": inc.severity,
            "status": inc.status,
        })

        # Link incidents to evidence from same case
        for ev in evidences:
            if ev.case_id == inc.case_id and ev.risk_score >= 0.4:
                ev_node_id = f"ev_{ev.id[:8]}"
                add_edge(ev_node_id, inc_node_id, "TRIGGERED", ev.risk_score)

    # Cross-link IPs that appear in multiple evidence items
    ip_to_evidences: Dict[str, List[str]] = {}
    for ev in evidences:
        for ip in (ev.nlp_entities or {}).get("ips", [])[:5]:
            ip_to_evidences.setdefault(ip, []).append(f"ev_{ev.id[:8]}")
    for ip, ev_ids in ip_to_evidences.items():
        if len(ev_ids) > 1:
            for i in range(len(ev_ids) - 1):
                ip_node_id = f"ip_{ip.replace('.', '_')}"
                add_edge(ev_ids[i], ev_ids[i + 1], "LINKED_TO", 0.7)

    return {"nodes": nodes, "edges": edges}
