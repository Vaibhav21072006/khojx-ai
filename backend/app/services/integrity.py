"""Cryptographic integrity verification and Merkle DAG engine for digital evidence."""
from __future__ import annotations

import hashlib
import hmac
import math
from typing import Any, Dict, List, Optional, Tuple, Union

CHUNK_SIZE = 4096  # 4 KB chunking for granular block-level Merkle verification


def compute_hash(content: Union[str, bytes]) -> str:
    """Compute standard SHA-256 hexadecimal hash for raw text or binary bytes.

    Args:
        content: String or byte array of the evidence file/log.

    Returns:
        64-character lowercase hexadecimal SHA-256 digest.
    """
    if isinstance(content, str):
        content_bytes = content.encode("utf-8", errors="replace")
    elif isinstance(content, (bytes, bytearray)):
        content_bytes = bytes(content)
    else:
        content_bytes = str(content).encode("utf-8")

    return hashlib.sha256(content_bytes).hexdigest().lower()


def chunk_data(data: bytes, chunk_size: int = CHUNK_SIZE) -> List[bytes]:
    """Split raw bytes into deterministic chunks.

    Args:
        data: Raw byte array.
        chunk_size: Size of each chunk in bytes.

    Returns:
        List of byte chunks (at least one chunk, even if data is empty).
    """
    if not data:
        return [b""]
    return [data[i : i + chunk_size] for i in range(0, len(data), chunk_size)]


def hash_leaf(chunk: bytes) -> str:
    """Compute SHA-256 digest for a Merkle leaf node using RFC 6962 leaf prefix."""
    # Prefix with 0x00 to prevent second-preimage attacks
    hasher = hashlib.sha256()
    hasher.update(b"\x00" + chunk)
    return hasher.hexdigest().lower()


def hash_internal_node(left_hex: str, right_hex: str) -> str:
    """Compute SHA-256 parent node hash from left and right child hex digests.

    Uses RFC 6962 internal node prefix 0x01.
    """
    hasher = hashlib.sha256()
    left_bytes = bytes.fromhex(left_hex)
    right_bytes = bytes.fromhex(right_hex)
    hasher.update(b"\x01" + left_bytes + right_bytes)
    return hasher.hexdigest().lower()


def build_merkle_tree(chunks: List[bytes]) -> Dict[str, Any]:
    """Construct a full binary Merkle tree from chunks.

    Returns:
        Dictionary containing:
            - root: Hex string of the Merkle root
            - leaves: List of hex hashes of the leaves
            - chunk_count: Total number of chunks
            - tree_levels: List of levels from leaves to root
    """
    if not chunks:
        chunks = [b""]

    leaves = [hash_leaf(chunk) for chunk in chunks]
    tree_levels: List[List[str]] = [leaves]

    current_level = leaves
    while len(current_level) > 1:
        next_level: List[str] = []
        for i in range(0, len(current_level), 2):
            left = current_level[i]
            # If odd number of nodes at this level, duplicate the last node
            right = current_level[i + 1] if i + 1 < len(current_level) else left
            parent = hash_internal_node(left, right)
            next_level.append(parent)
        tree_levels.append(next_level)
        current_level = next_level

    merkle_root = current_level[0]

    # Generate sample audit proofs for the first leaf and last leaf
    proofs: Dict[str, Any] = {
        "chunk_count": len(chunks),
        "chunk_size": CHUNK_SIZE,
        "leaf_hashes": leaves[:32],  # Cap stored leaf previews to prevent JSON bloat
        "tree_depth": len(tree_levels),
        "root": merkle_root,
    }

    return {
        "root": merkle_root,
        "leaves": leaves,
        "chunk_count": len(chunks),
        "tree_levels": tree_levels,
        "proof_summary": proofs,
    }


def generate_merkle_proof(tree_levels: List[List[str]], leaf_index: int) -> List[Dict[str, str]]:
    """Generate cryptographic audit path for a leaf at leaf_index."""
    proof: List[Dict[str, str]] = []
    idx = leaf_index

    for level in tree_levels[:-1]:
        is_right_child = (idx % 2) == 1
        sibling_idx = idx - 1 if is_right_child else idx + 1

        if sibling_idx >= len(level):
            sibling_hash = level[idx]  # Duplicated node
        else:
            sibling_hash = level[sibling_idx]

        proof.append({
            "direction": "left" if is_right_child else "right",
            "hash": sibling_hash,
        })
        idx = idx // 2

    return proof


def verify_merkle_proof(
    leaf_chunk_or_hash: Union[bytes, str],
    proof: List[Dict[str, str]],
    root_hash: str,
    is_leaf_hash: bool = False,
) -> bool:
    """Verify an audit proof against a known Merkle root in constant time."""
    if not root_hash or not proof:
        return False

    if is_leaf_hash:
        current = str(leaf_chunk_or_hash).lower().strip()
    else:
        current = hash_leaf(leaf_chunk_or_hash if isinstance(leaf_chunk_or_hash, bytes) else bytes(str(leaf_chunk_or_hash), "utf-8"))

    for step in proof:
        sibling = step["hash"].lower().strip()
        direction = step.get("direction", "right")

        if direction == "left":
            current = hash_internal_node(sibling, current)
        else:
            current = hash_internal_node(current, sibling)

    return hmac.compare_digest(current.lower().strip(), root_hash.lower().strip())


def verify_hash(content: Union[str, bytes], expected_hash: str) -> bool:
    """Verify evidence integrity by comparing computed SHA-256 with the expected hash.

    Uses constant-time comparison to protect against timing attacks.
    """
    if not expected_hash:
        return False
    computed = compute_hash(content)
    return hmac.compare_digest(computed.lower().strip(), expected_hash.lower().strip())


def verify_evidence_bytes(
    candidate_bytes: bytes,
    original_sealed_hash: str,
    original_merkle_root: str,
) -> Dict[str, Any]:
    """Perform comprehensive cryptographic verification of candidate bytes against sealed benchmarks.

    Args:
        candidate_bytes: Raw bytes of the file being verified.
        original_sealed_hash: SHA-256 hash computed when the evidence was initially sealed.
        original_merkle_root: Merkle root computed when the evidence was initially sealed.

    Returns:
        Verification report dictionary.
    """
    computed_sha256 = compute_hash(candidate_bytes)
    candidate_chunks = chunk_data(candidate_bytes, CHUNK_SIZE)
    candidate_tree = build_merkle_tree(candidate_chunks)
    computed_merkle_root = candidate_tree["root"]

    # 1. SHA-256 match check
    sha_match = hmac.compare_digest(
        computed_sha256.lower().strip(),
        original_sealed_hash.lower().strip(),
    )

    # 2. Merkle Root match check
    merkle_match = hmac.compare_digest(
        computed_merkle_root.lower().strip(),
        original_merkle_root.lower().strip(),
    )

    # 3. Overall integrity
    is_valid = sha_match and merkle_match
    is_tampered = not is_valid

    tamper_details: Optional[str] = None
    if is_tampered:
        tamper_details = (
            f"TAMPER DETECTED: Cryptographic mismatch identified against immutable sealed ledger.\n"
            f"- Sealed SHA-256:   {original_sealed_hash}\n"
            f"- Computed SHA-256: {computed_sha256}\n"
            f"- Sealed Merkle:    {original_merkle_root}\n"
            f"- Computed Merkle:  {computed_merkle_root}\n"
            f"Candidate file size: {len(candidate_bytes)} bytes across {len(candidate_chunks)} blocks."
        )

    return {
        "is_valid": is_valid,
        "is_tampered": is_tampered,
        "integrity_status": "INTEGRITY_VERIFIED" if is_valid else "TAMPER_DETECTED",
        "computed_hash": computed_sha256,
        "stored_hash": original_sealed_hash,
        "computed_merkle_root": computed_merkle_root,
        "stored_merkle_root": original_merkle_root,
        "tamper_details": tamper_details,
    }
