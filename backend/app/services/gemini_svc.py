"""AI service — Google Gemini API with graceful fallback."""
from __future__ import annotations

import logging
from typing import Any, Dict, List

logger = logging.getLogger("nyayatrace.ai")

_GEMINI_API_KEY: str = ""
DEFAULT_MODEL = "gemini-3.8-flash"


def init_gemini() -> None:
    """Initialise Gemini API from config."""
    from app.core.config import settings
    global _GEMINI_API_KEY
    _GEMINI_API_KEY = settings.GEMINI_API_KEY
    if _GEMINI_API_KEY:
        try:
            import google.generativeai as genai
            genai.configure(api_key=_GEMINI_API_KEY)
            logger.info("Gemini AI initialised (model: %s)", DEFAULT_MODEL)
        except Exception as exc:
            logger.warning("Gemini init warning: %s", exc)
    else:
        logger.warning("GEMINI_API_KEY not set — AI chat will return mock responses")


def _build_prompt(question: str, evidence_context: List[Dict], case_context: Dict) -> str:
    ev_lines = "\n".join(
        f"  [{e['id'][:8]}] {e['filename']} | source={e['source']} | "
        f"risk={e.get('risk_score', 0):.2f} | "
        f"IPs={e.get('nlp_entities', {}).get('ips', [])[:3]} | "
        f"users={e.get('nlp_entities', {}).get('users', [])[:3]}"
        for e in evidence_context[:10]
    )
    return f"""You are Khoj AI, an expert digital forensics investigation assistant.

CASE: {case_context.get('title', 'Unknown')}
DESCRIPTION: {case_context.get('description', 'N/A')}
INVESTIGATOR: {case_context.get('investigator', 'N/A')}

AVAILABLE EVIDENCE:
{ev_lines or '  (No evidence loaded yet)'}

INSTRUCTIONS:
- Answer forensic questions clearly and precisely
- Cite evidence by their 8-character ID in brackets e.g. [a1b2c3d4]
- Identify suspicious patterns, attack vectors, and timelines
- Suggest actionable investigative next steps
- Be factual and evidence-based

INVESTIGATOR QUESTION: {question}"""


async def ask_investigator(
    question: str,
    evidence_context: List[Dict],
    chat_history: List[Dict] = None,
    case_context: Dict = None,
    case_title: str = "",
    **kwargs: Any,
) -> Dict[str, Any]:
    """Call Gemini to answer a forensic question."""
    if case_context is None:
        case_context = {"title": case_title}
    elif case_title and "title" not in case_context:
        case_context["title"] = case_title
    if chat_history is None:
        chat_history = []

    if not _GEMINI_API_KEY:
        return _mock_response(question, evidence_context)

    try:
        import google.generativeai as genai
        model = genai.GenerativeModel(DEFAULT_MODEL)
        prompt = _build_prompt(question, evidence_context, case_context)

        history = []
        for msg in chat_history[-6:]:
            role = "user" if msg.get("role", "user") == "user" else "model"
            history.append({"role": role, "parts": [msg.get("content", "")]})

        chat = model.start_chat(history=history)
        response = chat.send_message(prompt)
        answer = response.text

    except Exception as exc:
        logger.error("Gemini call failed: %s", exc)
        answer = f"⚠️ AI error: {str(exc)[:300]}"

    cited = [e["id"] for e in evidence_context if e["id"][:8] in answer]
    return {
        "answer": answer,
        "cited_evidence": cited,
        "confidence": 0.87,
        "suggested_actions": _extract_actions(answer),
        "model": DEFAULT_MODEL,
    }


async def get_case_summary(case: Dict, evidences: List[Dict], api_key: str = "") -> Dict:
    """Generate a case summary using Gemini (async)."""
    key = api_key or _GEMINI_API_KEY
    high_risk = [e for e in evidences if e.get("risk_score", 0) >= 0.7]
    ev_lines = "\n".join(
        f"- [{e['id'][:8]}] {e['filename']} (risk={e.get('risk_score', 0):.2f})"
        for e in evidences[:10]
    )
    prompt = f"""Generate a professional digital forensics investigation summary.
Case: {case.get('title', 'N/A')}
Total Evidence: {len(evidences)} | High Risk: {len(high_risk)}
Evidence:\n{ev_lines or '(none)'}

Provide:
1. Executive Summary (3 sentences)
2. Key Findings (bullet points)
3. Suspected Attack Vector
4. Recommended Immediate Actions (numbered)
5. Evidence Integrity Status"""

    if not key:
        return {"summary": "AI summary requires GEMINI_API_KEY.", "case_id": case.get("id", ""), "evidence_count": len(evidences), "high_risk_count": len(high_risk)}

    try:
        import google.generativeai as genai
        genai.configure(api_key=key)
        model = genai.GenerativeModel(DEFAULT_MODEL)
        response = model.generate_content(prompt)
        summary_text = response.text
    except Exception as exc:
        summary_text = f"Summary error: {exc}"

    return {"summary": summary_text, "case_id": case.get("id", ""), "evidence_count": len(evidences), "high_risk_count": len(high_risk), "model": DEFAULT_MODEL}


def _mock_response(question: str, evidence_context: List[Dict]) -> Dict[str, Any]:
    high = [e for e in evidence_context if e.get("risk_score", 0) >= 0.7]
    answer = (
        f"🔍 **Khoj AI Analysis** (Demo Mode — set GEMINI_API_KEY to enable live AI)\n\n"
        f"Based on {len(evidence_context)} evidence artifacts, {len(high)} are high-risk.\n\n"
        f"**Question:** {question}\n\n"
        f"**Finding:** Suspicious activity detected across multiple log sources. "
        f"Cross-correlate authentication logs with network captures for lateral movement indicators. "
        f"Verify SHA-256 hashes of all flagged artifacts for tampering."
    )
    return {
        "answer": answer,
        "cited_evidence": [e["id"] for e in high[:3]],
        "confidence": 0.5,
        "suggested_actions": [
            "Review all high-risk evidence items",
            "Check for lateral movement between IPs",
            "Verify evidence integrity hashes",
            "Add GEMINI_API_KEY to .env for full AI analysis",
        ],
        "model": "demo-mode",
    }


def _extract_actions(text: str) -> List[str]:
    actions = []
    keywords = ["recommend", "suggest", "should", "next step", "investigate", "review", "check", "analyze", "isolate", "reset"]
    for line in text.split("\n"):
        stripped = line.strip().lstrip("0123456789.-) •*").strip()
        if any(kw in line.lower() for kw in keywords) and len(stripped) > 20:
            actions.append(stripped)
    return actions[:4]
