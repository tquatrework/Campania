from fastapi import APIRouter, Depends, WebSocket, WebSocketDisconnect, Query
from sqlalchemy.orm import Session
from typing import Optional
import json
from ..database import get_db, SessionLocal
from ..models import User, Message
from ..schemas import MessageCreate, MessageOut
from ..auth import get_current_user
from ..config import settings
from jose import JWTError, jwt

router = APIRouter(prefix="/api/chat", tags=["chat"])


class ConnectionManager:
    def __init__(self):
        self.active: dict[str, list[WebSocket]] = {}

    async def connect(self, ws: WebSocket, room: str):
        await ws.accept()
        self.active.setdefault(room, []).append(ws)

    def disconnect(self, ws: WebSocket, room: str):
        if room in self.active:
            self.active[room] = [c for c in self.active[room] if c != ws]

    async def broadcast(self, message: dict, room: str):
        for connection in list(self.active.get(room, [])):
            try:
                await connection.send_json(message)
            except Exception:
                self.active[room].remove(connection)


manager = ConnectionManager()


def get_user_from_token(token: str) -> Optional[User]:
    try:
        payload = jwt.decode(token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        user_id = payload.get("sub")
        if not user_id:
            return None
        db = SessionLocal()
        user = db.query(User).filter(User.id == int(user_id)).first()
        db.close()
        return user
    except (JWTError, Exception):
        return None


@router.websocket("/ws/{room}")
async def websocket_endpoint(ws: WebSocket, room: str, token: str = Query(...)):
    user = get_user_from_token(token)
    if not user:
        await ws.close(code=4001)
        return

    await manager.connect(ws, room)
    try:
        while True:
            data = await ws.receive_text()
            payload = json.loads(data)
            content = payload.get("content", "").strip()
            if not content or len(content) > 2000:
                continue

            db = SessionLocal()
            msg = Message(user_id=user.id, content=content, room=room)
            db.add(msg)
            db.commit()
            db.refresh(msg)

            out = {
                "id": msg.id,
                "user_id": user.id,
                "username": user.username,
                "first_name": user.first_name,
                "last_name": user.last_name,
                "avatar_url": user.avatar_url,
                "content": content,
                "room": room,
                "created_at": msg.created_at.isoformat(),
            }
            db.close()
            await manager.broadcast(out, room)
    except WebSocketDisconnect:
        manager.disconnect(ws, room)


@router.get("/history/{room}", response_model=list[MessageOut])
def chat_history(
    room: str,
    limit: int = Query(50, le=200),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    return (
        db.query(Message)
        .filter(Message.room == room)
        .order_by(Message.created_at.asc())
        .limit(limit)
        .all()
    )
