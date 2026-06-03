from app.database import SessionLocal
from app.models.walk import Walk
from app.models.message import Message

db = SessionLocal()
try:
    walks = db.query(Walk).all()
    print("Found walks:", len(walks))
    for w in walks:
        print(w.id, w.walker)
        # populate contacts
        w.tutor_name = w.tutor.full_name
        w.tutor_phone = w.tutor.phone
        w.walker_name = w.walker.full_name
        w.walker_phone = w.walker.phone
    print("Success")
except Exception as e:
    import traceback
    traceback.print_exc()
finally:
    db.close()
