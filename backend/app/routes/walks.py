from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
from decimal import Decimal
from app.database import get_db
from app.models.walk import Walk
from app.models.user import User, WalkerProfile
from app.models.pet import Pet
from datetime import datetime, timedelta
from app.schemas.walk import WalkCreate, WalkResponse, WalkComplete
from app.services.auth import get_current_user
from app.services.websocket import manager

router = APIRouter(prefix="/walks", tags=["Passeios"])

def populate_walk_contacts(walk: Walk) -> Walk:
    walk.tutor_name = walk.tutor.full_name
    walk.tutor_phone = walk.tutor.phone
    walk.walker_name = walk.walker.full_name
    walk.walker_phone = walk.walker.phone
    return walk

@router.post("/", response_model=WalkResponse, status_code=status.HTTP_201_CREATED)
def create_walk(
    walk: WalkCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role != "tutor":
        raise HTTPException(status_code=403, detail="Apenas tutores podem agendar passeios")

    pet = db.query(Pet).filter(Pet.id == walk.pet_id, Pet.owner_id == current_user.id).first()
    if not pet:
        raise HTTPException(status_code=404, detail="Pet não encontrado ou não pertence a você")

    walker = db.query(User).filter(User.id == walk.walker_id, User.role == "walker").first()
    if not walker:
        raise HTTPException(status_code=404, detail="Passeador não encontrado")

    # Utilizamos with_for_update() para aplicar um bloqueio de linha (Row-level lock) no perfil do passeador.
    # Isso garante que requisições concorrentes sejam enfileiradas pelo banco de dados, prevenindo Race Conditions
    # na reserva de uma mesma faixa de horário.
    walker_profile = db.query(WalkerProfile).filter(
        WalkerProfile.user_id == walker.id
    ).with_for_update().first()

    if not walker_profile:
        raise HTTPException(status_code=404, detail="Perfil do passeador não configurado")

    new_start = walk.scheduled_at
    new_end = new_start + timedelta(minutes=walk.duration_minutes)
    
    day_start = new_start.replace(hour=0, minute=0, second=0, microsecond=0)
    day_end = day_start + timedelta(days=1)

    existing_walks = db.query(Walk).filter(
        Walk.walker_id == walker.id,
        Walk.status.in_(["pending", "confirmed", "in_progress"]),
        Walk.scheduled_at >= day_start,
        Walk.scheduled_at < day_end
    ).all()

    for ew in existing_walks:
        ew_start = ew.scheduled_at
        
        if ew_start.tzinfo is None and new_start.tzinfo is not None:
            ew_start = ew_start.replace(tzinfo=new_start.tzinfo)
        elif ew_start.tzinfo is not None and new_start.tzinfo is None:
            ew_start = ew_start.replace(tzinfo=None)
            
        ew_end = ew_start + timedelta(minutes=ew.duration_minutes)
        
        if ew_start < new_end and ew_end > new_start:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="O passeador já possui um agendamento neste horário"
            )

    price = Decimal(walk.duration_minutes / 60) * walker_profile.price_per_hour

    new_walk = Walk(
        tutor_id=current_user.id,
        walker_id=walker.id,
        pet_id=pet.id,
        scheduled_at=walk.scheduled_at,
        duration_minutes=walk.duration_minutes,
        price=price,
        status="pending",
        payment_status="pending"
    )
    db.add(new_walk)
    db.commit()
    db.refresh(new_walk)
    return populate_walk_contacts(new_walk)

@router.get("/", response_model=List[WalkResponse])
def list_walks(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    try:
        if current_user.role == "tutor":
            db_walks = db.query(Walk).filter(Walk.tutor_id == current_user.id).all()
        else:
            db_walks = db.query(Walk).filter(Walk.walker_id == current_user.id).all()
        
        return [populate_walk_contacts(w) for w in db_walks]
    except Exception as e:
        import traceback
        error_msg = traceback.format_exc()
        raise HTTPException(status_code=500, detail=error_msg)

@router.post("/{walk_id}/accept", response_model=WalkResponse)
def accept_walk(
    walk_id: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    walk = db.query(Walk).filter(Walk.id == walk_id).first()
    if not walk:
        raise HTTPException(status_code=404, detail="Passeio não encontrado")

    if walk.walker_id != current_user.id:
        raise HTTPException(status_code=403, detail="Não autorizado")

    if walk.status != "pending":
        raise HTTPException(status_code=400, detail="Este passeio não está pendente")

    walk.status = "confirmed"
    db.commit()
    db.refresh(walk)

    background_tasks.add_task(
        manager.send_personal_message,
        {
            "type": "WALK_ACCEPTED",
            "walk_id": walk.id,
            "title": "Passeio Aceito!",
            "message": f"O passeador aceitou seu pedido."
        },
        walk.tutor_id
    )

    return populate_walk_contacts(walk)

@router.post("/{walk_id}/decline", response_model=WalkResponse)
def decline_walk(
    walk_id: str,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    walk = db.query(Walk).filter(Walk.id == walk_id).first()
    if not walk:
        raise HTTPException(status_code=404, detail="Passeio não encontrado")

    if walk.walker_id != current_user.id:
        raise HTTPException(status_code=403, detail="Não autorizado")

    if walk.status != "pending":
        raise HTTPException(status_code=400, detail="Este passeio não está pendente")

    walk.status = "cancelled"
    db.commit()
    db.refresh(walk)

    background_tasks.add_task(
        manager.send_personal_message,
        {
            "type": "WALK_DECLINED",
            "walk_id": walk.id,
            "title": "Passeio Recusado",
            "message": f"O passeador recusou seu pedido."
        },
        walk.tutor_id
    )

    return populate_walk_contacts(walk)

@router.post("/{walk_id}/pay", response_model=WalkResponse)
def mock_payment(
    walk_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    walk = db.query(Walk).filter(Walk.id == walk_id).first()
    if not walk:
        raise HTTPException(status_code=404, detail="Passeio não encontrado")

    if walk.tutor_id != current_user.id:
        raise HTTPException(status_code=403, detail="Não autorizado")

    if walk.status != "confirmed":
        raise HTTPException(status_code=400, detail="O passeio precisa ser aceito pelo passeador primeiro")

    walk.payment_status = "paid"
    db.commit()
    db.refresh(walk)
    return populate_walk_contacts(walk)

@router.post("/{walk_id}/start", response_model=WalkResponse)
def start_walk(
    walk_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    walk = db.query(Walk).filter(Walk.id == walk_id).first()
    if not walk:
        raise HTTPException(status_code=404, detail="Passeio não encontrado")

    if walk.walker_id != current_user.id:
        raise HTTPException(status_code=403, detail="Não autorizado")

    if walk.status != "confirmed" or walk.payment_status != "paid":
        raise HTTPException(status_code=400, detail="O passeio precisa estar confirmado e pago para iniciar")

    walk.status = "in_progress"
    walk.started_at = datetime.utcnow()
    db.commit()
    db.refresh(walk)
    return populate_walk_contacts(walk)

@router.post("/{walk_id}/complete", response_model=WalkResponse)
def complete_walk(
    walk_id: str,
    data: WalkComplete,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    walk = db.query(Walk).filter(Walk.id == walk_id).first()
    if not walk:
        raise HTTPException(status_code=404, detail="Passeio não encontrado")

    if walk.walker_id != current_user.id:
        raise HTTPException(status_code=403, detail="Não autorizado")

    if walk.status != "in_progress":
        raise HTTPException(status_code=400, detail="O passeio precisa estar em andamento para ser concluído")

    walk.status = "completed"
    walk.ended_at = datetime.utcnow()
    walk.report_photo = data.report_photo
    walk.report_notes = data.report_notes
    walk.route_coordinates = data.route_coordinates
    db.commit()
    db.refresh(walk)
    return populate_walk_contacts(walk)
