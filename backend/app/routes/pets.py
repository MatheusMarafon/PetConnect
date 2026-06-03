from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.pet import Pet
from app.models.user import User
from app.schemas.pet import PetCreate, PetResponse
from app.services.auth import get_current_user

router = APIRouter(prefix="/pets", tags=["Pets"])

@router.post("/", response_model=PetResponse, status_code=status.HTTP_201_CREATED)
def create_pet(
    pet: PetCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "tutor":
        raise HTTPException(status_code=403, detail="Apenas tutores podem cadastrar pets")

    new_pet = Pet(
        owner_id=current_user.id,
        name=pet.name,
        breed=pet.breed,
        age=pet.age,
        size=pet.size,
        photo_base64=pet.photo_base64,
        special_notes=pet.special_notes
    )
    db.add(new_pet)
    db.commit()
    db.refresh(new_pet)
    return new_pet

@router.get("/", response_model=List[PetResponse])
def list_pets(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "tutor":
        return []
    return db.query(Pet).filter(Pet.owner_id == current_user.id).all()
