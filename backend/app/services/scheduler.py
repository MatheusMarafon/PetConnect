import asyncio
from datetime import datetime, timedelta
from app.database import SessionLocal
from app.models.walk import Walk

async def expire_pending_walks():
    while True:
        await asyncio.sleep(60)
        db = SessionLocal()
        try:
            expiration_threshold = datetime.utcnow() - timedelta(minutes=30)
            
            expired_walks = db.query(Walk).filter(
                Walk.status == "pending",
                Walk.created_at <= expiration_threshold
            ).all()
            
            if expired_walks:
                for walk in expired_walks:
                    walk.status = "cancelled"
                db.commit()
        except Exception:
            db.rollback()
        finally:
            db.close()

def start_scheduler():
    asyncio.create_task(expire_pending_walks())
