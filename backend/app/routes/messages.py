from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app.models.message import Message
from app.models.walk import Walk
from app.schemas.message import MessageCreate, MessageResponse
from app.services.auth import get_current_user
from app.services.websocket import manager
from app.models.user import User

router = APIRouter(prefix="/walks/{walk_id}/messages", tags=["Messages"])

@router.get("", response_model=List[MessageResponse])
def get_messages(walk_id: str, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    walk = db.query(Walk).filter(Walk.id == walk_id).first()
    if not walk:
        raise HTTPException(status_code=404, detail="Passeio não encontrado")
    
    if current_user.id != walk.tutor_id and current_user.id != walk.walker_id:
        raise HTTPException(status_code=403, detail="Acesso negado a este chat")
    
    messages = db.query(Message).filter(Message.walk_id == walk_id).order_by(Message.created_at.asc()).all()
    return messages

@router.post("", response_model=MessageResponse, status_code=status.HTTP_201_CREATED)
async def create_message(walk_id: str, payload: MessageCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    walk = db.query(Walk).filter(Walk.id == walk_id).first()
    if not walk:
        raise HTTPException(status_code=404, detail="Passeio não encontrado")
    
    if current_user.id != walk.tutor_id and current_user.id != walk.walker_id:
        raise HTTPException(status_code=403, detail="Acesso negado a este chat")
    
    new_message = Message(
        walk_id=walk_id,
        sender_id=current_user.id,
        receiver_id=payload.receiver_id,
        content=payload.content
    )
    db.add(new_message)
    db.commit()
    db.refresh(new_message)
    
    # Notifica o destinatário via WebSocket
    message_dict = {
        "type": "chat_message",
        "message": {
            "id": new_message.id,
            "walk_id": new_message.walk_id,
            "sender_id": new_message.sender_id,
            "receiver_id": new_message.receiver_id,
            "content": new_message.content,
            "created_at": new_message.created_at.isoformat()
        }
    }
    await manager.send_personal_message(message_dict, payload.receiver_id)
    
    return new_message
