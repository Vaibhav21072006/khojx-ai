"""ML anomaly detection using scikit-learn Isolation Forest."""
from __future__ import annotations

import logging
from typing import Any, Dict, List, Tuple

logger = logging.getLogger("nyayatrace.ml")


def detect_anomalies(evidences: list) -> List[Tuple[str, float, bool]]:
    """Detect anomalies in evidence using Isolation Forest. Returns (id, score, is_anomaly)."""
    try:
        import numpy as np
        from sklearn.ensemble import IsolationForest

        if len(evidences) < 2:
            return [(e.id, round(float(e.risk_score), 4), e.risk_score > 0.7) for e in evidences]

        features = _extract_features(evidences)
        clf = IsolationForest(contamination=0.2, random_state=42, n_estimators=100)
        clf.fit(features)
        raw_scores = clf.score_samples(features)  # negative; more negative = more anomalous

        # Normalise to 0-1 (higher = more anomalous)
        min_s, max_s = raw_scores.min(), raw_scores.max()
        rng = max_s - min_s if max_s != min_s else 1.0
        norm_scores = [(max_s - s) / rng for s in raw_scores]

        threshold = 0.6
        return [
            (evidences[i].id, round(float(norm_scores[i]), 4), norm_scores[i] >= threshold)
            for i in range(len(evidences))
        ]

    except Exception as exc:
        logger.warning("ML model detection fallback: %s", exc)
        return [(e.id, round(float(e.risk_score or 0.5), 4), (e.risk_score or 0.0) >= 0.6) for e in evidences]


def compute_entity_risk(entity_data: Dict[str, Any]) -> float:
    """Compute aggregate risk score for an entity based on associated evidence risks."""
    risks = entity_data.get("evidence_risks", [])
    if not risks:
        return 0.10
    avg = sum(risks) / len(risks)
    mx = max(risks)
    count_boost = min(0.2, (len(risks) - 1) * 0.05)
    return round(min(1.0, 0.6 * mx + 0.4 * avg + count_boost), 2)


def _extract_features(evidences: list):
    """Extract numeric feature vector from evidence list."""
    import numpy as np

    rows = []
    for e in evidences:
        entities = e.nlp_entities or {}
        n_ips = len(entities.get("ips", []))
        n_users = len(entities.get("users", []))
        n_urls = len(entities.get("urls", [])) + len(entities.get("domains", []))
        n_actions = len(entities.get("actions", [])) + len(entities.get("commands", []))
        n_patterns = len(entities.get("patterns", []))
        risk = float(e.risk_score or 0.0)
        content_len = len(e.content or "") / 10000.0
        rows.append([n_ips, n_users, n_urls, n_actions, n_patterns, risk, content_len])

    return np.array(rows, dtype=float)
