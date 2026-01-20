"""Configuration settings for DeliveryLab RD backend."""
from pathlib import Path
import os

# Base paths - use absolute paths for container compatibility
BASE_DIR = Path(__file__).parent.parent.resolve()
DATA_DIR = BASE_DIR / "data"
OUTPUT_DIR = BASE_DIR / "output"

# Ensure directories exist
DATA_DIR.mkdir(exist_ok=True)
OUTPUT_DIR.mkdir(exist_ok=True)

# File paths
ORDERS_CSV = DATA_DIR / "orders.csv"
RESULTS_CSV = OUTPUT_DIR / "results.csv"
SEED_PARAMS_JSON = DATA_DIR / "seed_params.json"

# API settings
API_PREFIX = "/api"
CORS_ORIGINS = [
    "http://localhost:5173",  # Vite default
    "http://127.0.0.1:5173",  # Vite with 127.0.0.1
    "http://localhost:3000",  # Alternative dev port
    "http://127.0.0.1:3000",
    "*",  # Allow all origins for development
]
