"""Renewable Tender Intelligence Platform - FastAPI server."""
from fastapi import FastAPI, APIRouter
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
import os
import logging
from pathlib import Path

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

from database import client, db  # noqa: E402  (after dotenv)
from seed_data import seed_sources_if_empty  # noqa: E402
from routers.public import router as public_router  # noqa: E402
from routers.admin import router as admin_router  # noqa: E402

app = FastAPI(title="Renewable Tender Intelligence API", version="1.0.0")

# Root-level health endpoint (no /api prefix needed for root, but we still
# expose /api/health for ingress consistency).
api_root = APIRouter(prefix="/api")


@api_root.get("/")
async def api_root_get():
    return {"name": "Renewable Tender Intelligence API", "version": "1.0.0"}


@api_root.get("/health")
async def health():
    return {"status": "ok"}


app.include_router(api_root)
app.include_router(public_router)
app.include_router(admin_router)


app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@app.on_event("startup")
async def on_startup():
    await seed_sources_if_empty()
    logger.info("Seeded sources (if empty).")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
