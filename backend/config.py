"""
Twelve-Factor App — Principle III: Config.
Loads all environment-specific configuration from environment variables (.env)
rather than hardcoding values in source code.
"""

import os
from pathlib import Path

try:
    from dotenv import load_dotenv
except ImportError:
    load_dotenv = None

# Load backend/.env (and project root .env if present) for development configuration
if load_dotenv is not None:
    _BACKEND_ENV_PATH = Path(__file__).resolve().parent / ".env"
    _ROOT_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
    if _BACKEND_ENV_PATH.exists():
        load_dotenv(dotenv_path=_BACKEND_ENV_PATH)
    if _ROOT_ENV_PATH.exists():
        load_dotenv(dotenv_path=_ROOT_ENV_PATH)


def _as_bool(value: str, default: bool = False) -> bool:
    if value is None:
        return default
    return value.strip().lower() in ("1", "true", "yes", "on")


def _as_origins(value: str):
    if not value or value.strip() == "*":
        return "*"
    return [origin.strip() for origin in value.split(",") if origin.strip()]


class Config:
    APP_ENV = os.getenv("APP_ENV", "development")
    FLASK_HOST = os.getenv("FLASK_HOST", "0.0.0.0")
    FLASK_PORT = int(os.getenv("FLASK_PORT", "5000"))
    FLASK_DEBUG = _as_bool(os.getenv("FLASK_DEBUG", "true"), default=True)
    CORS_ORIGINS = _as_origins(os.getenv("CORS_ORIGINS", "*"))
    DEFAULT_PAGE_LIMIT = int(os.getenv("DEFAULT_PAGE_LIMIT", "10"))

    # Auth credentials loaded from environment
    ADMIN_EMAIL = os.getenv("ADMIN_EMAIL", "admin@checkyospecs.io").strip().lower()
    ADMIN_PASSWORD = os.getenv("ADMIN_PASSWORD", "password123")
    DEMO_USER_EMAIL = os.getenv("DEMO_USER_EMAIL", "user@checkyospecs.io").strip().lower()
    DEMO_USER_PASSWORD = os.getenv("DEMO_USER_PASSWORD", "password123")
