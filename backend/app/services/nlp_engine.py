"""Natural Language Processing (NLP) & Forensics Entity Extraction Service.

Uses spaCy (en_core_web_sm) when available, with resilient regex-based fallback.
"""
from __future__ import annotations

import logging
import re
from typing import Any, Dict, List, Set

logger = logging.getLogger("nyayatrace.nlp")

# Try loading spaCy model, fall back gracefully if missing
_spacy_nlp = None
try:
    import spacy
    try:
        _spacy_nlp = spacy.load("en_core_web_sm")
        logger.info("spaCy 'en_core_web_sm' model loaded successfully.")
    except Exception as model_err:
        logger.warning(
            "spaCy model 'en_core_web_sm' not available (%s). Utilizing advanced regex heuristics.",
            model_err,
        )
except ImportError:
    logger.warning("spaCy library not installed. Falling back to regex entity extractors.")


# Regex patterns for digital forensics artifacts
IP_REGEX = re.compile(
    r"\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b"
)
TIMESTAMP_ISO = re.compile(
    r"\b\d{4}-\d{2}-\d{2}[T\s]\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?\b"
)
TIMESTAMP_SYSLOG = re.compile(
    r"\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2}\s+\d{2}:\d{2}:\d{2}\b"
)
URL_REGEX = re.compile(
    r"\bhttps?://[a-zA-Z0-9_\-\.]+(?::[0-9]+)?(?:/[^\s\"'<>]*)?\b",
    re.IGNORECASE,
)
FILE_PATH_REGEX = re.compile(
    r"(?:/(?:etc|var|bin|usr|home|tmp|opt|root|sys|dev)/[a-zA-Z0-9_\.\-/]+|[A-Za-z]:\\[a-zA-Z0-9_\.\-\\]+|[a-zA-Z0-9_\-]+\.(?:exe|sh|py|dll|log|pcap|txt|enc|tar|zip|gz|conf|json|yaml|bin|elf|audit))",
    re.IGNORECASE,
)
USER_KEYWORD_REGEX = re.compile(
    r"(?:user(?:name)?|for|by|from|account|sudo:\s+)\s*[:=]?\s*['\"]?([a-zA-Z0-9_\-\.]{2,32})['\"]?",
    re.IGNORECASE,
)
ACTION_PATTERNS = [
    (re.compile(r"failed password|authentication failure|invalid user", re.I), "AUTH_FAILURE"),
    (re.compile(r"accepted (?:password|publickey)", re.I), "AUTH_SUCCESS"),
    (re.compile(r"session opened for user", re.I), "SESSION_OPENED"),
    (re.compile(r"session closed for user", re.I), "SESSION_CLOSED"),
    (re.compile(r"COMMAND=.*?sudo|sudo su|sudo -s|su -", re.I), "PRIVILEGE_ESCALATION"),
    (re.compile(r"port scan|syn stealth|nmap scan|masscan", re.I), "PORT_SCAN"),
    (re.compile(r"curl -X POST|wget --post|transfer\.sh|apex_dump|\.enc|exfiltrat", re.I), "DATA_EXFILTRATION"),
    (re.compile(r"new process|spawned process|execve|powershell -enc", re.I), "PROCESS_SPAWN"),
    (re.compile(r"cleared log|tamper|log truncated|auditd stopped", re.I), "ANTI_FORENSICS"),
]


def extract_entities(text: str) -> Dict[str, List[str]]:
    """Extract IPs, usernames, timestamps, filenames, actions, and URLs from forensic text.

    Args:
        text: Raw log text or evidence content string.

    Returns:
        Dictionary mapping entity types to deduplicated lists of extracted strings.
    """
    if not text:
        return {
            "ips": [],
            "users": [],
            "timestamps": [],
            "filenames": [],
            "actions": [],
            "urls": [],
        }

    # Extract IPs
    raw_ips = IP_REGEX.findall(text)
    # Filter out obvious false positives like 0.0.0.0 if not helpful, keep valid ones
    ips = sorted(list(set(raw_ips)))

    # Extract Timestamps
    timestamps: Set[str] = set(TIMESTAMP_ISO.findall(text))
    timestamps.update(TIMESTAMP_SYSLOG.findall(text))

    # Extract URLs
    urls = sorted(list(set(URL_REGEX.findall(text))))

    # Extract Filenames & Paths
    raw_files = FILE_PATH_REGEX.findall(text)
    filenames = sorted(list(set(raw_files)))

    # Extract Usernames via Regex
    users_set: Set[str] = set()
    for match in USER_KEYWORD_REGEX.finditer(text):
        uname = match.group(1).strip(" '\".,;:()")
        # Filter noise words
        if uname.lower() not in {"the", "a", "an", "failed", "invalid", "password", "port", "ssh", "ssh2", "tcp", "udp"}:
            users_set.add(uname)

    # Use spaCy for PERSON or ORG names if available
    if _spacy_nlp:
        try:
            doc = _spacy_nlp(text[:4000])  # limit length for fast processing
            for ent in doc.ents:
                if ent.label_ in ("PERSON", "ORG") and len(ent.text) > 2:
                    cleaned = ent.text.strip().replace("\n", " ")
                    if not re.search(r"\d{3}", cleaned) and len(cleaned) < 25:
                        users_set.add(cleaned)
        except Exception as e:
            logger.debug("spaCy extraction exception: %s", e)

    # Identify Actions
    actions_set: Set[str] = set()
    for pattern, action_name in ACTION_PATTERNS:
        if pattern.search(text):
            actions_set.add(action_name)

    return {
        "ips": ips,
        "users": sorted(list(users_set)),
        "timestamps": sorted(list(timestamps)),
        "filenames": filenames,
        "actions": sorted(list(actions_set)),
        "urls": urls,
    }


def detect_patterns(text: str) -> List[Dict[str, Any]]:
    """Detect suspicious attack patterns, MITRE techniques, and indicators of compromise.

    Args:
        text: Raw log text or evidence content.

    Returns:
        List of pattern dicts with category, description, severity, and matched context.
    """
    patterns: List[Dict[str, Any]] = []
    if not text:
        return patterns

    # 1. Brute Force & Credential Stuffing
    failed_attempts = len(re.findall(r"failed password|invalid user|authentication failure", text, re.I))
    if failed_attempts >= 3:
        patterns.append({
            "category": "BRUTE_FORCE",
            "technique": "T1110 - Brute Force",
            "severity": "HIGH",
            "description": f"Multiple authentication failures detected ({failed_attempts} occurrences) indicating possible brute force or credential stuffing attack.",
            "occurrences": failed_attempts,
        })
    elif failed_attempts > 0:
        patterns.append({
            "category": "BRUTE_FORCE",
            "technique": "T1110.001 - Password Guessing",
            "severity": "MEDIUM",
            "description": f"Failed password attempt observed ({failed_attempts} occurrences).",
            "occurrences": failed_attempts,
        })

    # 2. Privilege Escalation
    if re.search(r"COMMAND=.*?(/bin/bash|/bin/sh|/usr/bin/sudo)|sudo su|sudoers|setuid|mimikatz|privilege::debug", text, re.I):
        patterns.append({
            "category": "PRIVILEGE_ESCALATION",
            "technique": "T1548 - Abuse Elevation Control Mechanism",
            "severity": "CRITICAL",
            "description": "Privilege escalation activity detected: interactive shell spawned via sudo or credential elevation tool invoked.",
        })

    # 3. Data Exfiltration & Sensitive Access
    exfil_match = re.search(
        r"(?:transfer\.sh|apex_dump|\.enc|curl\s+-X\s+POST|base64\s+-w0|large\s+data\s+transfer|id_rsa|/etc/shadow|\.aws/credentials)",
        text,
        re.I,
    )
    if exfil_match:
        patterns.append({
            "category": "DATA_EXFILTRATION",
            "technique": "T1048 - Exfiltration Over Alternative Protocol",
            "severity": "CRITICAL",
            "description": f"Potential data exfiltration or sensitive key access pattern identified matching: {exfil_match.group(0)}",
        })

    # 4. Lateral Movement & Network Reconnaissance
    if re.search(r"(?:port\s+scan|syn\s+stealth|nmap|masscan|psexec|wmic|smbclient|winrm)", text, re.I):
        patterns.append({
            "category": "LATERAL_MOVEMENT",
            "technique": "T1046 - Network Service Scanning",
            "severity": "HIGH",
            "description": "Network scanning, port sweeps, or lateral service invocation detected.",
        })

    # 5. Anti-Forensics & Tampering
    if re.search(r"(?:cleared\s+log|history\s+-c|log\s+truncated|tamper|auditd\s+stop|rm\s+-rf\s+/var/log)", text, re.I):
        patterns.append({
            "category": "DEFENSE_EVASION",
            "technique": "T1070 - Indicator Removal on Host",
            "severity": "CRITICAL",
            "description": "Evidence of anti-forensic techniques: command history purging or log tampering.",
        })

    return patterns


def compute_risk_score(entities: Dict[str, Any], patterns: List[Dict[str, Any]]) -> float:
    """Compute normalized risk score between 0.0 and 1.0 based on entities and detected patterns.

    Args:
        entities: Extracted entity dictionary.
        patterns: List of detected security pattern findings.

    Returns:
        Calibrated forensic risk score (0.0 to 1.0).
    """
    score = 0.0

    # Severity weights for patterns
    severity_weights = {
        "CRITICAL": 0.40,
        "HIGH": 0.25,
        "MEDIUM": 0.15,
        "LOW": 0.05,
    }

    for p in patterns:
        sev = p.get("severity", "MEDIUM")
        score += severity_weights.get(sev, 0.15)

    # Multipliers / additions based on entity anomalies
    ips = entities.get("ips", [])
    if len(ips) > 2:
        score += 0.10

    # High-risk usernames
    users = entities.get("users", [])
    privileged_users = {"root", "admin", "administrator", "system"}
    if any(u.lower() in privileged_users for u in users):
        score += 0.15

    # Suspicious actions detected
    actions = entities.get("actions", [])
    if "PRIVILEGE_ESCALATION" in actions:
        score += 0.20
    if "DATA_EXFILTRATION" in actions:
        score += 0.25
    if "ANTI_FORENSICS" in actions:
        score += 0.30
    if "AUTH_FAILURE" in actions:
        score += 0.10

    # If nothing suspicious at all, assign a baseline clean score
    if not patterns and not actions:
        score = 0.05 if entities.get("ips") else 0.0

    # Clamp strictly between 0.0 and 1.0
    return round(min(max(score, 0.0), 1.0), 2)
