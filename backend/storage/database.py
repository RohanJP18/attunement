from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

from backend.core.config import get_settings

settings = get_settings()


def _build_engine():
    if settings.database_url.startswith("postgresql"):
        return create_engine(
            settings.database_url,
            future=True,
            pool_pre_ping=True,
            connect_args={"sslmode": "require"},
        )
    return create_engine(settings.database_url, future=True, pool_pre_ping=True)


engine = _build_engine()

SessionLocal = sessionmaker(bind=engine, autoflush=False, autocommit=False, future=True)

Base = declarative_base()


def init_db() -> None:
    # Import models so SQLAlchemy registers tables before create_all runs.
    from backend.storage import models  # noqa: F401

    Base.metadata.create_all(bind=engine)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

