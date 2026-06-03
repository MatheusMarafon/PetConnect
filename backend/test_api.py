import requests
from app.database import SessionLocal
from app.models.user import User
from app.services.auth import create_access_token

db = SessionLocal()
try:
    user = db.query(User).filter(User.role == "walker").first()
    token = create_access_token({"sub": user.id, "role": user.role})
    print("Token:", token)
    res = requests.get("http://localhost:8000/walks/", headers={"Authorization": f"Bearer {token}"})
    print("Status code:", res.status_code)
    print("Response:", res.text)
except Exception as e:
    import traceback
    traceback.print_exc()
finally:
    db.close()
