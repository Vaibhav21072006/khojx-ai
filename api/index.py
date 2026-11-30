"""Vercel Serverless Function Entrypoint for NyayaTrace AI / Khoj AI FastAPI Backend."""
from __future__ import annotations

import os
import sys

# Ensure backend directory is in python module search path
backend_dir = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", "backend"))
if backend_dir not in sys.path:
    sys.path.insert(0, backend_dir)

# Signal Vercel serverless environment
os.environ["VERCEL"] = "1"

# Import main FastAPI application instance
from app.main import app
