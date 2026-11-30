"""Repeatable test suite for cryptographic integrity verification and tamper detection.

Validates Requirements:
1. Calculates SHA-256 from actual uploaded bytes.
2. Stores original evidence hash and Merkle root independently upon sealing.
3. Compares candidate/stored hash against previously sealed hash for the same evidence record.
4. Never overwrites the original sealed hash during verification.
5. Displays TAMPER DETECTED and INTEGRITY FAILED when bytes differ.
6. Displays INTEGRITY VERIFIED only when current hash and Merkle proof match stored sealed root.
7. Distinguishes new evidence upload from verification of an existing evidence record.
8. Seal original -> modify 1 byte -> assert verification fails; assert unchanged passes.
"""
from __future__ import annotations

import io
import pytest
from app.services.integrity import (
    build_merkle_tree,
    chunk_data,
    compute_hash,
    generate_merkle_proof,
    verify_evidence_bytes,
    verify_merkle_proof,
)


def test_merkle_dag_and_single_byte_tamper_detection():
    """Unit test for Merkle DAG and single-byte divergence detection."""
    original_log = (
        b"Oct 15 03:14:22 gateway sshd[3829]: Failed password for invalid user admin from 185.220.101.5 port 51204\n"
        b"Oct 15 03:14:26 gateway sshd[3830]: Accepted publickey for svc_backup from 185.220.101.5 port 51205 ssh2\n"
        b"Oct 15 03:15:01 gateway sudo: svc_backup : TTY=pts/0 ; COMMAND=/usr/bin/python3 -c 'import socket;'\n"
    )

    # 1. Calculate SHA-256 and Merkle DAG root from original bytes
    sealed_sha = compute_hash(original_log)
    chunks = chunk_data(original_log)
    tree = build_merkle_tree(chunks)
    sealed_merkle = tree["root"]

    # 2. Verify unchanged original bytes pass
    verify_clean = verify_evidence_bytes(original_log, sealed_sha, sealed_merkle)
    assert verify_clean["is_valid"] is True
    assert verify_clean["is_tampered"] is False
    assert verify_clean["integrity_status"] == "INTEGRITY_VERIFIED"
    assert verify_clean["tamper_details"] is None

    # 3. Modify exactly ONE byte (e.g. change port 51204 to 51205)
    tampered_log = bytearray(original_log)
    # Find position of '4' in 51204 and change to '9'
    pos = tampered_log.index(b"51204") + 4
    tampered_log[pos] = ord("9")
    tampered_bytes = bytes(tampered_log)

    # Assert exactly 1 byte difference
    diff_count = sum(1 for a, b in zip(original_log, tampered_bytes) if a != b)
    assert diff_count == 1

    # 4. Verify tampered bytes against original sealed record
    verify_tampered = verify_evidence_bytes(tampered_bytes, sealed_sha, sealed_merkle)
    assert verify_tampered["is_valid"] is False
    assert verify_tampered["is_tampered"] is True
    assert verify_tampered["integrity_status"] == "TAMPER_DETECTED"
    assert verify_tampered["tamper_details"] is not None
    assert "TAMPER DETECTED" in verify_tampered["tamper_details"]
    assert verify_tampered["stored_hash"] == sealed_sha  # Stored sealed benchmark remained untouched!


@pytest.mark.asyncio
async def test_api_upload_and_tamper_verification_lifecycle():
    """Integration test testing FastAPI endpoints for upload, verification, and tamper detection."""
    from httpx import ASGITransport, AsyncClient
    from app.core.database import init_db
    from app.main import app

    await init_db()

    transport = ASGITransport(app=app)
    async with AsyncClient(transport=transport, base_url="http://test") as client:
        # Step A: Get or create a case
        cases_res = await client.get("/api/v1/cases/")
        assert cases_res.status_code == 200
        cases = cases_res.json()
        if cases:
            case_id = cases[0]["id"]
        else:
            create_res = await client.post(
                "/api/v1/cases/",
                json={
                    "title": "Automated Integrity Test Case",
                    "description": "Case for cryptographic tamper verification testing",
                    "investigator": "Test Analyst",
                },
            )
            assert create_res.status_code == 201
            case_id = create_res.json()["id"]

        # Step B: Upload original sample_auth.log
        original_content = (
            b"Oct 15 10:00:01 server sshd[100]: Accepted password for root from 192.168.1.50\n"
            b"Oct 15 10:05:00 server sudo: root : TTY=pts/0 ; COMMAND=/bin/bash\n"
        )
        files = {
            "file": ("sample_auth.log", io.BytesIO(original_content), "text/plain"),
        }
        data = {
            "case_id": case_id,
            "source": "AUTH_LOG",
            "file_type": "LOG",
            "uploaded_by": "Senior Forensic Analyst",
        }
        upload_res = await client.post("/api/v1/evidence/upload", data=data, files=files)
        assert upload_res.status_code == 201
        ev_data = upload_res.json()
        evidence_id = ev_data["id"]
        original_sealed_hash = ev_data["sha256_hash"]
        merkle_root = ev_data["merkle_root"]

        assert original_sealed_hash == compute_hash(original_content)
        assert merkle_root is not None

        # Step C: Re-verify stored record without candidate file -> Must PASS
        verify_clean_res = await client.post(f"/api/v1/evidence/{evidence_id}/verify")
        assert verify_clean_res.status_code == 200
        clean_json = verify_clean_res.json()
        assert clean_json["is_tampered"] is False
        assert clean_json["is_valid"] is True
        assert clean_json["integrity_status"] == "INTEGRITY_VERIFIED"
        assert clean_json["stored_hash"] == original_sealed_hash

        # Step D: Verify with unmodified candidate file -> Must PASS
        files_unmodified = {
            "file": ("sample_auth_VERIFIED.log", io.BytesIO(original_content), "text/plain"),
        }
        cand_clean_res = await client.post(
            f"/api/v1/evidence/{evidence_id}/verify",
            files=files_unmodified,
        )
        assert cand_clean_res.status_code == 200
        cand_clean_json = cand_clean_res.json()
        assert cand_clean_json["is_tampered"] is False
        assert cand_clean_json["is_valid"] is True
        assert cand_clean_json["integrity_status"] == "INTEGRITY_VERIFIED"

        # Step E: Modify ONE byte and audit candidate file -> Must FAIL with TAMPER_DETECTED
        tampered_content = bytearray(original_content)
        tampered_content[10] = ord("9")  # Modify '1' to '9' in timestamp
        tampered_bytes = bytes(tampered_content)

        files_tampered = {
            "file": ("sample_auth_TAMPERED.log", io.BytesIO(tampered_bytes), "text/plain"),
        }
        cand_tampered_res = await client.post(
            f"/api/v1/evidence/{evidence_id}/verify",
            files=files_tampered,
        )
        assert cand_tampered_res.status_code == 200
        tampered_json = cand_tampered_res.json()
        assert tampered_json["is_tampered"] is True
        assert tampered_json["is_valid"] is False
        assert tampered_json["integrity_status"] == "TAMPER_DETECTED"
        assert tampered_json["stored_hash"] == original_sealed_hash  # NEVER overwritten!
        assert tampered_json["computed_hash"] == compute_hash(tampered_bytes)
        assert "TAMPER DETECTED" in tampered_json["tamper_details"]

        # Step F: Uploading sample_auth_TAMPERED.log as a new upload must create an independent record (Req 7)
        files_new_upload = {
            "file": ("sample_auth_TAMPERED.log", io.BytesIO(tampered_bytes), "text/plain"),
        }
        new_upload_res = await client.post(
            "/api/v1/evidence/upload",
            data={"case_id": case_id, "source": "AUTH_LOG"},
            files=files_new_upload,
        )
        assert new_upload_res.status_code == 201
        new_ev = new_upload_res.json()
        # Must have its own distinct ID and own sealed hash
        assert new_ev["id"] != evidence_id
        assert new_ev["sha256_hash"] == compute_hash(tampered_bytes)
        assert new_ev["original_sealed_hash"] == compute_hash(tampered_bytes)
