"""Database initialization helper to create all tables."""

from app.db.session import engine
from app.db.base import Base
# Import all models to ensure metadata is fully populated
import app.models  # noqa: F401


def init_db():
    """Creates all database tables defined in models."""
    Base.metadata.create_all(bind=engine)


if __name__ == "__main__":
    init_db()
    print("Database tables initialized successfully.")
