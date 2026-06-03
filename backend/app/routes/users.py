import math
from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from decimal import Decimal
from app.database import get_db
from app.models.user import User, WalkerProfile
from app.schemas.user import UserResponse, UserUpdate
from app.services.auth import get_current_user

router = APIRouter(prefix="/users", tags=["Usuários / Passeadores"])

def haversine_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    # Retorna a distância em km
    R = 6371.0
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

from app.models.walk import Walk
from datetime import datetime, timedelta

@router.get("/walkers", response_model=List[UserResponse])
def list_walkers(
    lat: Optional[float] = Query(None, description="Latitude do tutor"),
    lon: Optional[float] = Query(None, description="Longitude do tutor"),
    max_distance_km: Optional[float] = Query(10.0, description="Distância máxima de busca"),
    min_rating: Optional[float] = Query(None, description="Avaliação mínima"),
    max_price: Optional[float] = Query(None, description="Preço máximo por hora"),
    date: Optional[str] = Query(None, description="Data desejada (YYYY-MM-DD)"),
    time: Optional[str] = Query(None, description="Hora desejada (HH:MM)"),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    query = db.query(User).join(WalkerProfile).filter(
        User.role == "walker",
        WalkerProfile.is_available == True
    )

    if min_rating is not None:
        query = query.filter(WalkerProfile.rating_avg >= min_rating)
    if max_price is not None:
        query = query.filter(WalkerProfile.price_per_hour <= max_price)

    walkers = query.all()

    # Filtro de Disponibilidade (Data e Hora)
    if date and time:
        try:
            target_datetime = datetime.strptime(f"{date} {time}", "%Y-%m-%d %H:%M")
            target_end = target_datetime + timedelta(minutes=30)  # Utilizando 30 minutos conforme solicitado

            # Busca todos os passeios conflitantes para qualquer passeador nestas datas
            conflicting_walks = db.query(Walk.walker_id).filter(
                Walk.status.in_(["pending", "confirmed", "in_progress"])
            ).all()
            
            # Vamos verificar o conflito manualmente para lidar com os timezones e durações variáveis
            busy_walker_ids = set()
            all_active_walks = db.query(Walk).filter(
                Walk.status.in_(["pending", "confirmed", "in_progress"])
            ).all()

            for wk in all_active_walks:
                wk_start = wk.scheduled_at
                # Se wk_start tem tzinfo, precisamos garantir que comparamos corretamente
                if wk_start.tzinfo is not None:
                    wk_start = wk_start.replace(tzinfo=None) # Ignorando tzinfo para simplificar na POC local
                
                wk_end = wk_start + timedelta(minutes=wk.duration_minutes)
                
                # Checa sobreposição de horário
                if wk_start < target_end and wk_end > target_datetime:
                    busy_walker_ids.add(wk.walker_id)
            
            walkers = [w for w in walkers if w.id not in busy_walker_ids]

        except ValueError:
            pass # Ignora filtro se a data/hora estiver num formato inválido

    if lat is None or lon is None:
        return walkers

    filtered_walkers = []
    for w in walkers:
        if w.latitude is not None and w.longitude is not None:
            distance = haversine_distance(lat, lon, float(w.latitude), float(w.longitude))
            if distance <= max_distance_km:
                w.distance = distance
                filtered_walkers.append(w)
    
    filtered_walkers.sort(key=lambda x: getattr(x, 'distance', 999999))
    return filtered_walkers

@router.put("/profile", response_model=UserResponse)
def update_profile(
    profile_data: UserUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if profile_data.full_name is not None:
        current_user.full_name = profile_data.full_name
    if profile_data.phone is not None:
        current_user.phone = profile_data.phone
    if profile_data.address is not None:
        current_user.address = profile_data.address
    if profile_data.latitude is not None:
        current_user.latitude = profile_data.latitude
    if profile_data.longitude is not None:
        current_user.longitude = profile_data.longitude

    if current_user.role == "walker":
        walker_profile = db.query(WalkerProfile).filter(WalkerProfile.user_id == current_user.id).first()
        if walker_profile:
            if profile_data.bio is not None:
                walker_profile.bio = profile_data.bio
            if profile_data.price_per_hour is not None:
                walker_profile.price_per_hour = profile_data.price_per_hour
            if profile_data.is_available is not None:
                walker_profile.is_available = profile_data.is_available

    db.commit()
    db.refresh(current_user)
    return current_user
