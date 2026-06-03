from app.database import SessionLocal
from app.models.walk import Walk
from app.schemas.walk import WalkResponse

def populate_walk_contacts(walk: Walk) -> Walk:
    walk.tutor_name = walk.tutor.full_name
    walk.tutor_phone = walk.tutor.phone
    walk.walker_name = walk.walker.full_name
    walk.walker_phone = walk.walker.phone
    return walk

db = SessionLocal()
try:
    walks = db.query(Walk).all()
    for w in walks:
        w = populate_walk_contacts(w)
        try:
            resp = WalkResponse.from_orm(w)
            print(f"Walk {w.id} serialized successfully.")
        except Exception as e:
            print(f"Error serializing Walk {w.id}:")
            print(e)
except Exception as e:
    import traceback
    traceback.print_exc()
finally:
    db.close()
