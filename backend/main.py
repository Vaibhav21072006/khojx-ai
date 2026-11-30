"""Vercel entrypoint for FastAPI backend."""
from __future__ import annotations

import os
import sys

# Ensure backend root is in PYTHONPATH
sys.path.insert(0, os.path.dirname(__file__))

# Import the FastAPI app instance from app.main
from app.main import app
