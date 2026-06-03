from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from app.routes import auth, users, pets, walks, reviews, messages
from app.services.scheduler import start_scheduler
from app.services.websocket import manager

app = FastAPI(title="PetConnect API", version="0.1.0")

@app.websocket("/ws/{user_id}")
async def websocket_endpoint(websocket: WebSocket, user_id: str):
    await manager.connect(websocket, user_id)
    try:
        while True:
            # Mantém a conexão aberta esperando mensagens do cliente (opcional)
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(user_id)

@app.on_event("startup")
async def startup_event():
    start_scheduler()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(pets.router)
app.include_router(walks.router)
app.include_router(reviews.router)
app.include_router(messages.router)

@app.get("/")
def read_root():
    return {"message": "PetConnect API rodando com sucesso"}
