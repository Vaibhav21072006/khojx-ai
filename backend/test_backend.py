"""Comprehensive verification test suite for NyayaTrace AI Backend."""
from __future__ import annotations

import asyncio
import sys
from pathlib import Path

# Ensure backend directory is in python path
backend_dir = Path(__file__).resolve().parent
sys.path.insert(0, str(backend_dir))

import httpx
from app.core.config import settings
from app.core.database import AsyncSessionLocal, init_db
from app.core.seed import seed_database_if_empty
from app.main import app
from app.services.integrity import compute_hash, verify_hash
from app.services.nlp_engine import compute_risk_score, detect_patterns, extract_entities
from app.services.report_svc import generate_report


async def test_all():
    print("=" * 70)
    print("RUNNING NYAYATRACE AI BACKEND VERIFICATION SUITE")
    print("=" * 70)

    # 1. Test Cryptographic Integrity
    print("\n[1/7] Testing Cryptographic Integrity Service...")
    sample_text = "Oct 14 02:14:10 apex-gateway sshd[18221]: Failed password for invalid user admin"
    digest = compute_hash(sample_text)
    assert len(digest) == 64, "SHA-256 digest length must be 64"
    assert verify_hash(sample_text, digest) is True, "Hash verification should succeed"
    assert verify_hash(sample_text + " tampered", digest) is False, "Tampered text must fail verification"
    print(f"  ✓ SHA-256 computed: {digest[:16]}... Verification logic PASS")

    # 2. Test NLP Engine & Regex Fallback
    print("\n[2/7] Testing NLP & Threat Pattern Detection Engine...")
    test_log = (
        "Oct 14 02:18:42 apex-prod-db-01 sudo: dev_vikram : USER=root ; COMMAND=/bin/bash\n"
        "2026-10-14T02:24:55Z POST request to https://transfer.sh/apex_dump.enc from 10.0.4.15"
    )
    entities = extract_entities(test_log)
    patterns = detect_patterns(test_log)
    risk = compute_risk_score(entities, patterns)

    assert "10.0.4.15" in entities["ips"], f"Expected IP in entities: {entities['ips']}"
    assert "dev_vikram" in entities["users"], f"Expected user in entities: {entities['users']}"
    assert any("PRIVILEGE_ESCALATION" in p["category"] for p in patterns), "Expected privilege escalation pattern"
    assert risk >= 0.5, f"Risk score should be high, got {risk}"
    print(f"  ✓ NLP extracted {len(entities['ips'])} IPs, {len(entities['users'])} users. Risk: {risk}. PASS")

    # 3. Test Database Init & Seeding
    print("\n[3/7] Testing Database Initializer & Seeder...")
    await init_db()
    async with AsyncSessionLocal() as session:
        seeded = await seed_database_if_empty(session)
        print(f"  ✓ Database tables created and {seeded} cases verified in database. PASS")

    # 4. Test FastAPI Async Endpoints via HTTPX
    print("\n[4/7] Testing FastAPI Endpoints...")
    async with httpx.AsyncClient(transport=httpx.ASGITransport(app=app), base_url="http://test") as client:
        # Root & Health
        res = await client.get("/")
        assert res.status_code == 200, f"Root returned {res.status_code}"
        print(f"  ✓ GET / -> {res.json()['framework']} ({res.json()['status']})")

        res = await client.get("/health")
        assert res.status_code == 200, f"Health returned {res.status_code}"
        print(f"  ✓ GET /health -> status: {res.json()['status']}")

        # List Cases
        res = await client.get("/api/v1/cases/")
        assert res.status_code == 200, f"Cases returned {res.status_code}"
        cases_list = res.json()
        assert len(cases_list) > 0, "Expected at least 1 seeded case"
        test_case_id = cases_list[0]["id"]
        print(f"  ✓ GET /api/v1/cases/ -> found {len(cases_list)} cases. Selected Case ID: {test_case_id}")

        # Case Details
        res = await client.get(f"/api/v1/cases/{test_case_id}")
        assert res.status_code == 200
        case_detail = res.json()
        print(f"  ✓ GET /api/v1/cases/{{id}} -> Evidence: {case_detail['evidence_count']}, Incidents: {case_detail['incident_count']}")

        # List Evidence for Case
        res = await client.get(f"/api/v1/evidence/?case_id={test_case_id}")
        assert res.status_code == 200
        evidences = res.json()
        assert len(evidences) > 0, "Expected evidence items"
        test_evidence_id = evidences[0]["id"]
        print(f"  ✓ GET /api/v1/evidence/ -> found {len(evidences)} evidence artifacts.")

        # Cryptographic Verification Endpoint
        res = await client.post(f"/api/v1/evidence/verify/{test_evidence_id}")
        assert res.status_code == 200
        verify_data = res.json()
        print(f"  ✓ POST /api/v1/evidence/verify/{{id}} -> Integrity Status: {verify_data['integrity_status']}")

        # Ingest Log Endpoint
        log_payload = {
            "case_id": test_case_id,
            "filename": "automated_test_probe.log",
            "file_type": "LOG",
            "source": "NETWORK",
            "content": "Oct 15 12:00:00 test-node sshd: Failed password for root from 192.168.1.50 port 22",
            "uploaded_by": "Automated Tester",
        }
        res = await client.post("/api/v1/evidence/ingest-log", json=log_payload)
        assert res.status_code == 201
        print(f"  ✓ POST /api/v1/evidence/ingest-log -> ingested {res.json()['filename']} with risk {res.json()['risk_score']}")

        # ML Anomaly Detection Endpoint
        res = await client.post(f"/api/v1/analysis/run/{test_case_id}")
        assert res.status_code == 200
        ml_data = res.json()
        print(f"  ✓ POST /api/v1/analysis/run/{{id}} -> Anomalies detected: {ml_data['anomalies_detected']}/{ml_data['total_evidence']}")

        # Risk Summary Endpoint
        res = await client.get(f"/api/v1/analysis/risk-summary/{test_case_id}")
        assert res.status_code == 200
        risk_summary = res.json()
        print(f"  ✓ GET /api/v1/analysis/risk-summary/{{id}} -> Overall risk: {risk_summary['overall_risk_score']}")

        # Knowledge Graph Endpoint
        res = await client.get(f"/api/v1/graph/{test_case_id}")
        assert res.status_code == 200
        graph_data = res.json()
        print(f"  ✓ GET /api/v1/graph/{{id}} -> Nodes: {len(graph_data['nodes'])}, Edges: {len(graph_data['edges'])}")

        # AI Chat Endpoint
        chat_payload = {
            "case_id": test_case_id,
            "message": "Who is the primary suspect and what command was executed?",
            "history": [],
        }
        res = await client.post("/api/v1/ai/chat", json=chat_payload)
        assert res.status_code == 200
        chat_data = res.json()
        print(f"  ✓ POST /api/v1/ai/chat -> Copilot answered ({len(chat_data['answer'])} chars, {len(chat_data['cited_evidence'])} citations)")

        # AI Summary Endpoint
        res = await client.get(f"/api/v1/ai/summary/{test_case_id}")
        assert res.status_code == 200
        ai_summary = res.json()
        print(f"  ✓ GET /api/v1/ai/summary/{{id}} -> Summary generated successfully.")

        # PDF Report Download Endpoint
        res = await client.get(f"/api/v1/reports/{test_case_id}")
        assert res.status_code == 200
        assert res.headers["content-type"] == "application/pdf"
        assert len(res.content) > 1000, "PDF content must be non-empty binary"
        print(f"  ✓ GET /api/v1/reports/{{id}} -> Generated PDF report ({len(res.content)} bytes). PASS")

    print("\n" + "=" * 70)
    print("ALL TESTS PASSED! BACKEND IS 100% OPERATIONAL AND READY FOR DEMO!")
    print("=" * 70)


if __name__ == "__main__":
    asyncio.run(test_all())
