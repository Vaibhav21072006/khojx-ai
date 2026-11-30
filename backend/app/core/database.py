"""Async database engine and session setup supporting PostgreSQL and SQLite fallback."""
from __future__ import annotations

import asyncio
import logging
from typing import AsyncGenerator
import sqlalchemy as sa
from sqlalchemy import text
from sqlalchemy.ext.asyncio import (
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)
from sqlalchemy.orm import declarative_base
from app.core.config import settings

logger = logging.getLogger("nyayatrace.database")

Base = declarative_base()

# Configure engine connection arguments based on dialect
connect_args = {}
if "sqlite" in settings.DATABASE_URL:
    connect_args = {"check_same_thread": False}

engine = create_async_engine(
    settings.DATABASE_URL,
    echo=False,
    connect_args=connect_args,
    future=True,
)

AsyncSessionLocal = async_sessionmaker(
    bind=engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False,
)


def _migrate_tables(sync_conn) -> None:
    """Migrate sqlite/postgres schema dynamically to ensure all cryptographic fields exist."""
    try:
        result = sync_conn.execute(text("PRAGMA table_info(evidences)"))
        rows = result.fetchall()
        if rows:
            existing_cols = {row[1] for row in rows}
            new_columns = [
                ("original_sealed_hash", "VARCHAR(64)"),
                ("merkle_root", "VARCHAR(64)"),
                ("merkle_proof", "JSON"),
                ("file_path", "VARCHAR(512)"),
                ("tamper_details", "TEXT"),
                ("integrity_status", "VARCHAR(50) DEFAULT 'INTEGRITY_VERIFIED'"),
            ]
            for col_name, col_type in new_columns:
                if col_name not in existing_cols:
                    sync_conn.execute(text(f"ALTER TABLE evidences ADD COLUMN {col_name} {col_type}"))
                    logger.info("Migrated column evidences.%s", col_name)

            sync_conn.execute(text("UPDATE evidences SET original_sealed_hash = sha256_hash WHERE original_sealed_hash IS NULL"))
            sync_conn.execute(text("UPDATE evidences SET integrity_status = 'INTEGRITY_VERIFIED' WHERE integrity_status IS NULL"))
    except Exception as exc:
        logger.debug("Table column migration notice: %s", exc)


_db_initialized = False
_db_init_lock = asyncio.Lock()


async def ensure_db_initialized() -> None:
    """Guarantee database tables and seed dataset exist even in serverless environments."""
    global _db_initialized
    if not _db_initialized:
        async with _db_init_lock:
            if not _db_initialized:
                await init_db()
                try:
                    from app.core.seed import seed_database_if_empty
                    async with AsyncSessionLocal() as session:
                        await seed_database_if_empty(session)
                except Exception as seed_err:
                    logger.warning("Automatic seed check: %s", seed_err)
                _db_initialized = True


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """Dependency that yields an async database session per request."""
    await ensure_db_initialized()
    async with AsyncSessionLocal() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db() -> None:
    """Create all database tables on application startup and ensure schema migrations."""
    global engine, AsyncSessionLocal
    try:
        async with engine.begin() as conn:
            import app.models  # noqa: F401
            await conn.run_sync(Base.metadata.create_all)
            await conn.run_sync(_migrate_tables)
            logger.info("Database tables initialized successfully via %s", settings.DATABASE_URL)
    except Exception as exc:
        logger.warning(
            "Primary database connection failed (%s). Falling back to local SQLite database.",
            exc,
        )
        sqlite_url = "sqlite+aiosqlite:///./nyayatrace.db"
        engine = create_async_engine(
            sqlite_url,
            echo=False,
            connect_args={"check_same_thread": False},
            future=True,
        )
        AsyncSessionLocal = async_sessionmaker(
            bind=engine,
            class_=AsyncSession,
            expire_on_commit=False,
            autocommit=False,
            autoflush=False,
        )
        async with engine.begin() as conn:
            import app.models  # noqa: F401
            await conn.run_sync(Base.metadata.create_all)
            await conn.run_sync(_migrate_tables)
            logger.info("Fallback SQLite database initialized successfully at ./nyayatrace.db")
