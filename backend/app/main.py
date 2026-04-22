from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from .config import settings
from .database import engine, Base
from .models import *  # noqa: F401,F403 – ensure all models are registered
from .routers import auth, users, actions, contacts, badges, chat
from .services.gamification import seed_badges

Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Campania",
    description="Outil de gestion de campagnes politiques",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

app.include_router(auth.router)
app.include_router(users.router)
app.include_router(actions.router)
app.include_router(contacts.router)
app.include_router(badges.router)
app.include_router(chat.router)


@app.on_event("startup")
def on_startup():
    from .database import SessionLocal
    db = SessionLocal()
    try:
        seed_badges(db)
    finally:
        db.close()


@app.get("/api/health")
def health():
    return {"status": "ok", "app": "Campania"}
