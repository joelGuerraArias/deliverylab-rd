#!/bin/bash

# Production start script for Render/Railway/Fly
# Reads PORT from environment (set by hosting platform)

# Ensure data and output directories exist
mkdir -p data output

# Start uvicorn
# PORT is set by the hosting platform (Render, Railway, etc.)
# Default to 8000 if not set
exec python -m uvicorn app:app --host 0.0.0.0 --port ${PORT:-8000}
