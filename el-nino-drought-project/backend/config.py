import os
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

class Config:
    """Base application configuration."""
    SECRET_KEY = os.getenv("SECRET_KEY", "academic-pbl-el-nino-secret-key-2026")
    DEBUG = os.getenv("FLASK_DEBUG", "True").lower() in ("true", "1", "t")
    PORT = int(os.getenv("PORT", 5000))
    HOST = os.getenv("HOST", "127.0.0.1")
    CORS_ORIGIN = os.getenv("CORS_ORIGIN", "*")
    PROJECT_NAME = "El Niño-Based Drought Risk and Agricultural Water Requirement Prediction"
    VERSION = "0.1.0-alpha (Scaffolding)"
