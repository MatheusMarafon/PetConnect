from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.walk import Walk
from app.models.review import Review
from app.models.user import User, WalkerProfile
from app.schemas.review import ReviewCreate, ReviewResponse
from app.services.auth import get_current_user

router = APIRouter(prefix="/reviews", tags=["Avaliações"])

@router.post("/", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
def create_review(
    review: ReviewCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "tutor":
        raise HTTPException(status_code=403, detail="Apenas tutores podem avaliar passeios")

    # Verifica se o passeio existe, se está completo e pertence ao tutor
    walk = db.query(Walk).filter(Walk.id == review.walk_id).first()
    if not walk:
        raise HTTPException(status_code=404, detail="Passeio não encontrado")

    if walk.tutor_id != current_user.id:
        raise HTTPException(status_code=403, detail="Você não é o tutor deste passeio")

    if walk.status != "completed":
        raise HTTPException(status_code=400, detail="Apenas passeios concluídos podem ser avaliados")

    # Verifica se já foi avaliado
    existing_review = db.query(Review).filter(Review.walk_id == walk.id).first()
    if existing_review:
        raise HTTPException(status_code=400, detail="Este passeio já foi avaliado")

    # Cria avaliação
    new_review = Review(
        walk_id=walk.id,
        tutor_id=current_user.id,
        walker_id=walk.walker_id,
        rating=review.rating,
        comment=review.comment
    )
    db.add(new_review)
    db.commit()
    db.refresh(new_review)

    # Recalcula média de avaliação do passeador
    avg_rating = db.query(func.avg(Review.rating)).filter(Review.walker_id == walk.walker_id).scalar()
    
    walker_profile = db.query(WalkerProfile).filter(WalkerProfile.user_id == walk.walker_id).first()
    if walker_profile:
        walker_profile.rating_avg = round(float(avg_rating or 0.0), 2)
        db.commit()

    return new_review
