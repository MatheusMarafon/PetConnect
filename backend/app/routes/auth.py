from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User, WalkerProfile
from app.schemas.user import UserRegisterRequest, Token, UserLogin
from app.services.auth import get_password_hash, verify_password, create_access_token

router = APIRouter(prefix="/auth", tags=["Autenticação"])

@router.post("/register", response_model=Token, status_code=status.HTTP_201_CREATED)
def register(request: UserRegisterRequest, db: Session = Depends(get_db)):
    db_user = db.query(User).filter(User.email == request.user.email).first()
    if db_user:
        raise HTTPException(status_code=400, detail="E-mail já cadastrado")

    new_user = User(
        email=request.user.email,
        password_hash=get_password_hash(request.user.password),
        full_name=request.user.full_name,
        phone=request.user.phone,
        role=request.user.role,
        latitude=request.user.latitude,
        longitude=request.user.longitude,
        address=request.user.address
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    if new_user.role == "walker":
        if not request.walker_profile:
            db.delete(new_user)
            db.commit()
            raise HTTPException(
                status_code=400, 
                detail="Passeadores precisam fornecer dados de perfil (preço por hora, etc.)"
            )
        new_profile = WalkerProfile(
            user_id=new_user.id,
            bio=request.walker_profile.bio,
            price_per_hour=request.walker_profile.price_per_hour,
            is_available=request.walker_profile.is_available
        )
        db.add(new_profile)
        db.commit()
        db.refresh(new_user)

    access_token = create_access_token(data={"sub": new_user.id})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": new_user
    }

@router.post("/login", response_model=Token)
def login(request: UserLogin, db: Session = Depends(get_db)):
    user = db.query(User).filter(User.email == request.email).first()
    if not user or not verify_password(request.password, user.password_hash):
        raise HTTPException(status_code=400, detail="E-mail ou senha incorretos")
    
    access_token = create_access_token(data={"sub": user.id})
    return {
        "access_token": access_token,
        "token_type": "bearer",
        "user": user
    }
