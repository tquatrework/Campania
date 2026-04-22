from pydantic import BaseModel, EmailStr, field_validator
from datetime import datetime
from typing import Optional
from .models import ActionType, UserRole, ContactType, ContactStatus


# ── Auth ─────────────────────────────────────────────────────────────────────

class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class TokenData(BaseModel):
    user_id: Optional[int] = None


# ── User ─────────────────────────────────────────────────────────────────────

class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str
    first_name: str = ""
    last_name: str = ""
    phone: str = ""
    city: str = ""

    @field_validator("username")
    @classmethod
    def username_alphanumeric(cls, v: str) -> str:
        if len(v) < 3:
            raise ValueError("Le nom d'utilisateur doit faire au moins 3 caractères")
        return v

    @field_validator("password")
    @classmethod
    def password_min_length(cls, v: str) -> str:
        if len(v) < 6:
            raise ValueError("Le mot de passe doit faire au moins 6 caractères")
        return v


class UserUpdate(BaseModel):
    first_name: Optional[str] = None
    last_name: Optional[str] = None
    phone: Optional[str] = None
    city: Optional[str] = None
    email: Optional[EmailStr] = None


class UserOut(BaseModel):
    id: int
    username: str
    email: str
    first_name: str
    last_name: str
    phone: str
    city: str
    role: UserRole
    points: int
    avatar_url: Optional[str]
    created_at: datetime

    model_config = {"from_attributes": True}


class UserPublic(BaseModel):
    id: int
    username: str
    first_name: str
    last_name: str
    city: str
    points: int
    avatar_url: Optional[str]

    model_config = {"from_attributes": True}


# ── Action ────────────────────────────────────────────────────────────────────

class ActionCreate(BaseModel):
    action_type: ActionType
    title: str = ""
    description: str = ""
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    address: str = ""


class ActionOut(BaseModel):
    id: int
    user_id: int
    action_type: ActionType
    title: str
    description: str
    latitude: Optional[float]
    longitude: Optional[float]
    address: str
    photo_url: Optional[str]
    points_earned: int
    created_at: datetime
    user: UserPublic

    model_config = {"from_attributes": True}


class ActionStats(BaseModel):
    total: int
    affichage: int
    boitage: int
    marche: int
    reunion: int
    social: int
    autre: int


# ── VIP Contact ───────────────────────────────────────────────────────────────

class VIPContactCreate(BaseModel):
    name: str
    title: str = ""
    organization: str = ""
    phone: str = ""
    email: str = ""
    notes: str = ""
    contact_type: ContactType = ContactType.AUTRE
    status: ContactStatus = ContactStatus.A_CONTACTER
    city: str = ""


class VIPContactUpdate(BaseModel):
    name: Optional[str] = None
    title: Optional[str] = None
    organization: Optional[str] = None
    phone: Optional[str] = None
    email: Optional[str] = None
    notes: Optional[str] = None
    contact_type: Optional[ContactType] = None
    status: Optional[ContactStatus] = None
    city: Optional[str] = None
    last_contact_date: Optional[datetime] = None


class VIPContactOut(BaseModel):
    id: int
    user_id: int
    name: str
    title: str
    organization: str
    phone: str
    email: str
    notes: str
    contact_type: ContactType
    status: ContactStatus
    city: str
    last_contact_date: Optional[datetime]
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


# ── Badge ─────────────────────────────────────────────────────────────────────

class BadgeOut(BaseModel):
    id: int
    name: str
    description: str
    icon: str
    color: str
    points_reward: int

    model_config = {"from_attributes": True}


class UserBadgeOut(BaseModel):
    id: int
    badge: BadgeOut
    awarded_at: datetime

    model_config = {"from_attributes": True}


# ── Challenge ─────────────────────────────────────────────────────────────────

class ChallengeCreate(BaseModel):
    title: str
    description: str = ""
    icon: str = "🎯"
    action_type: Optional[ActionType] = None
    target_count: int
    points_reward: int = 100
    start_date: datetime
    end_date: datetime


class ChallengeOut(BaseModel):
    id: int
    title: str
    description: str
    icon: str
    action_type: Optional[ActionType]
    target_count: int
    points_reward: int
    start_date: datetime
    end_date: datetime
    is_active: bool

    model_config = {"from_attributes": True}


class UserChallengeOut(BaseModel):
    id: int
    challenge: ChallengeOut
    progress: int
    completed: bool
    completed_at: Optional[datetime]

    model_config = {"from_attributes": True}


# ── Leaderboard ───────────────────────────────────────────────────────────────

class LeaderboardEntry(BaseModel):
    rank: int
    user: UserPublic
    points: int
    action_count: int


# ── Message / Chat ────────────────────────────────────────────────────────────

class MessageCreate(BaseModel):
    content: str
    room: str = "general"


class MessageOut(BaseModel):
    id: int
    user_id: int
    content: str
    room: str
    created_at: datetime
    user: UserPublic

    model_config = {"from_attributes": True}
