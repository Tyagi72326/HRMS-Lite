"""
MySQL database connection for HRMS Lite.
Set MYSQL_* variables in backend/.env
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, declarative_base
from sqlalchemy.pool import QueuePool
from dotenv import load_dotenv

load_dotenv()

MYSQL_USER = os.getenv("MYSQL_USER", "root")
MYSQL_PASSWORD = os.getenv("MYSQL_PASSWORD", "")
MYSQL_HOST = os.getenv("MYSQL_HOST", "localhost")
MYSQL_PORT = os.getenv("MYSQL_PORT", "3306")
MYSQL_DATABASE = os.getenv("MYSQL_DATABASE", "hrms_lite")

DATABASE_URL = (
    f"mysql+pymysql://{MYSQL_USER}:{MYSQL_PASSWORD}@{MYSQL_HOST}:{MYSQL_PORT}/{MYSQL_DATABASE}"
)

engine = create_engine(
    DATABASE_URL,
    poolclass=QueuePool,
    pool_pre_ping=True,
    echo=False,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables and run migrations for existing DBs."""
    from sqlalchemy import text
    from models import Employee, Attendance  # noqa: F401
    Base.metadata.create_all(bind=engine)

    with engine.connect() as conn:
        try:
            conn.execute(text(
                "ALTER TABLE employees ADD COLUMN updated_at DATETIME "
                "DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP"
            ))
            conn.commit()
        except Exception as e:
            if "Duplicate column name" not in str(e):
                raise

        for col_def in [
            "date DATE NULL",
            "status VARCHAR(20) DEFAULT 'present'",
            "created_at DATETIME DEFAULT CURRENT_TIMESTAMP",
        ]:
            try:
                conn.execute(text(f"ALTER TABLE attendance ADD COLUMN {col_def}"))
                conn.commit()
            except Exception as e:
                if "Duplicate column name" not in str(e):
                    raise
