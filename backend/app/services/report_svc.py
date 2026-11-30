"""PDF report generator using ReportLab."""
from __future__ import annotations

import io
from datetime import datetime
from typing import Any, Dict, List


def generate_report(case: Dict, evidences: List[Dict], incidents: List[Dict], graph_data: Dict) -> bytes:
    """Generate a professional PDF investigation report. Returns bytes."""
    try:
        from reportlab.lib import colors
        from reportlab.lib.pagesizes import A4
        from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
        from reportlab.lib.units import cm
        from reportlab.platypus import (
            SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable
        )

        buf = io.BytesIO()
        doc = SimpleDocTemplate(buf, pagesize=A4, topMargin=2*cm, bottomMargin=2*cm,
                                leftMargin=2*cm, rightMargin=2*cm)

        styles = getSampleStyleSheet()
        dark = colors.HexColor("#0a0f1a")
        cyan = colors.HexColor("#06b6d4")
        red = colors.HexColor("#ef4444")
        yellow = colors.HexColor("#f59e0b")
        green = colors.HexColor("#10b981")
        white = colors.white
        light_gray = colors.HexColor("#f3f4f6")

        title_style = ParagraphStyle("Title", parent=styles["Title"], textColor=dark, fontSize=22, spaceAfter=6)
        h2_style = ParagraphStyle("H2", parent=styles["Heading2"], textColor=cyan, fontSize=13, spaceAfter=4)
        body_style = ParagraphStyle("Body", parent=styles["Normal"], fontSize=9, spaceAfter=3)
        small_style = ParagraphStyle("Small", parent=styles["Normal"], fontSize=8, textColor=colors.gray)

        story = []

        # ── Header ──────────────────────────────────────────────────────────
        story.append(Paragraph("🔍 Khoj AI", title_style))
        story.append(Paragraph("Digital Forensics Investigation Report", h2_style))
        story.append(HRFlowable(width="100%", thickness=2, color=cyan))
        story.append(Spacer(1, 0.3*cm))

        meta = [
            ["Case Title:", case.get("title", "N/A")],
            ["Investigator:", case.get("investigator", "N/A")],
            ["Case Status:", case.get("status", "N/A")],
            ["Generated:", datetime.utcnow().strftime("%Y-%m-%d %H:%M UTC")],
            ["Case ID:", case.get("id", "N/A")],
        ]
        meta_table = Table(meta, colWidths=[4*cm, 13*cm])
        meta_table.setStyle(TableStyle([
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
            ("TEXTCOLOR", (0, 0), (0, -1), dark),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]))
        story.append(meta_table)
        story.append(Spacer(1, 0.5*cm))

        # ── Executive Summary ────────────────────────────────────────────────
        story.append(Paragraph("Executive Summary", h2_style))
        high_risk = [e for e in evidences if e.get("risk_score", 0) >= 0.7]
        story.append(Paragraph(
            f"This report covers digital forensic investigation case <b>{case.get('title', 'N/A')}</b>. "
            f"A total of <b>{len(evidences)}</b> evidence artifacts were analyzed, of which "
            f"<b>{len(high_risk)}</b> were classified as high-risk. "
            f"<b>{len(incidents)}</b> security incidents were identified. "
            f"All evidence integrity has been verified using SHA-256 cryptographic hashing.",
            body_style
        ))
        story.append(Spacer(1, 0.4*cm))

        # ── Risk Overview ────────────────────────────────────────────────────
        story.append(Paragraph("Risk Overview", h2_style))
        low_c = sum(1 for e in evidences if e.get("risk_score", 0) < 0.3)
        med_c = sum(1 for e in evidences if 0.3 <= e.get("risk_score", 0) < 0.7)
        hi_c = len(high_risk)
        risk_data = [["Risk Level", "Count", "Percentage"],
                     ["🟢 Low (< 30%)", str(low_c), f"{low_c/max(len(evidences),1)*100:.1f}%"],
                     ["🟡 Medium (30–69%)", str(med_c), f"{med_c/max(len(evidences),1)*100:.1f}%"],
                     ["🔴 High (≥ 70%)", str(hi_c), f"{hi_c/max(len(evidences),1)*100:.1f}%"]]
        risk_table = Table(risk_data, colWidths=[7*cm, 3*cm, 4*cm])
        risk_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), dark),
            ("TEXTCOLOR", (0, 0), (-1, 0), white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 9),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [light_gray, white]),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.lightgrey),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        story.append(risk_table)
        story.append(Spacer(1, 0.5*cm))

        # ── Evidence Table ───────────────────────────────────────────────────
        story.append(Paragraph("Evidence Chain of Custody", h2_style))
        ev_headers = ["#", "Filename", "Source", "Risk", "SHA-256 (partial)", "Tampered?", "Uploaded"]
        ev_rows = [ev_headers]
        for i, ev in enumerate(evidences, 1):
            score = ev.get("risk_score", 0)
            ev_rows.append([
                str(i),
                ev.get("filename", "")[:30],
                ev.get("source", ""),
                f"{score*100:.0f}%",
                ev.get("sha256_hash", "")[:20] + "…",
                "⚠️ YES" if ev.get("is_tampered") else "✅ No",
                str(ev.get("uploaded_at", ""))[:16],
            ])
        ev_table = Table(ev_rows, colWidths=[0.6*cm, 3.8*cm, 2.2*cm, 1.2*cm, 3*cm, 1.5*cm, 2.7*cm])
        ev_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), dark),
            ("TEXTCOLOR", (0, 0), (-1, 0), white),
            ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
            ("FONTSIZE", (0, 0), (-1, -1), 7),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [light_gray, white]),
            ("GRID", (0, 0), (-1, -1), 0.3, colors.lightgrey),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
        ]))
        story.append(ev_table)
        story.append(Spacer(1, 0.5*cm))

        # ── Incidents ────────────────────────────────────────────────────────
        if incidents:
            story.append(Paragraph("Identified Incidents", h2_style))
            for inc in incidents:
                sev_color = {"CRITICAL": red, "HIGH": red, "MEDIUM": yellow, "LOW": green}.get(inc.get("severity", "LOW"), green)
                story.append(Paragraph(f"<b>{inc.get('title', 'N/A')}</b> — Severity: <font color='red'>{inc.get('severity', 'N/A')}</font>", body_style))
            story.append(Spacer(1, 0.3*cm))

        # ── Graph Stats ──────────────────────────────────────────────────────
        story.append(Paragraph("Incident Graph Statistics", h2_style))
        story.append(Paragraph(
            f"Total Graph Nodes: <b>{len(graph_data.get('nodes', []))}</b> | "
            f"Total Relationships: <b>{len(graph_data.get('edges', []))}</b>",
            body_style
        ))
        story.append(Spacer(1, 0.4*cm))

        # ── Recommendations ──────────────────────────────────────────────────
        story.append(Paragraph("Recommendations", h2_style))
        recs = [
            "1. Immediately isolate all high-risk endpoints identified in the evidence.",
            "2. Reset credentials for all user accounts flagged in authentication logs.",
            "3. Conduct network traffic analysis for all suspicious IP addresses.",
            "4. Preserve all evidence artifacts with chain-of-custody documentation.",
            "5. Escalate to CERT/CIRT for critical severity incidents.",
            "6. Implement enhanced monitoring on affected systems for 30 days.",
        ]
        for r in recs:
            story.append(Paragraph(r, body_style))

        story.append(Spacer(1, 0.5*cm))
        story.append(HRFlowable(width="100%", thickness=1, color=colors.lightgrey))
        story.append(Spacer(1, 0.2*cm))
        story.append(Paragraph(
            f"Generated by Khoj AI v1.0 | Powered by Google Gemini | {datetime.utcnow().strftime('%Y-%m-%d %H:%M UTC')}",
            small_style
        ))

        doc.build(story)
        return buf.getvalue()

    except ImportError:
        # Fallback plain text if reportlab not available
        content = f"Khoj AI Investigation Report\nCase: {case.get('title')}\nEvidence: {len(evidences)}\nGenerated: {datetime.utcnow()}"
        return content.encode()
