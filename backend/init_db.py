"""
Run this script once to initialize the database tables manually.
Useful for testing or resetting the database outside of Docker.

Usage:
    cd backend
    python init_db.py
"""

import sys
import os

# Make sure we can import backend modules
sys.path.insert(0, os.path.dirname(__file__))

from database import engine, Base
import models  # noqa: F401 — registers all models with Base

def init():
    print("🔧 Initializing database...")
    Base.metadata.drop_all(bind=engine)    # Wipe existing tables
    Base.metadata.create_all(bind=engine)  # Recreate all tables fresh
    print("✅ Tables created:")
    for table in Base.metadata.sorted_tables:
        print(f"   • {table.name}")
    print("\n🚀 Database ready. Run: uvicorn main:app --reload")

if __name__ == "__main__":
    init()
