from sqlalchemy import (
    Column, Integer, String, Float, Boolean, DateTime, ForeignKey, Text,
    Enum as SAEnum, UniqueConstraint
)
from sqlalchemy.orm import relationship
from datetime import datetime
import enum
from .database import Base


class ActionType(str, enum.Enum):
    AFFICHAGE = "affichage"
    BOITAGE = "boitage"
    MARCHE = "marche"
    REUNION = "reunion"
    SOCIAL = "social"
    AUTRE = "autre"


class UserRole(str, enum.Enum):
    ADMIN = "admin"
    MILITANT = "militant"


class ContactType(str, enum.Enum):
    MAIRE = "maire"
    ELU = "elu"
    ASSOCIATIF = "associatif"
    MEDIA = "media"
    PERSONNALITE = "personnalite"
    AUTRE = "autre"


class ContactStatus(str, enum.Enum):
    A_CONTACTER = "a_contacter"
    CONTACTE = "contacte"
    SOUTIEN = "soutien"
    REFUS = "refus"
    EN_ATTENTE = "en_attente"


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String(50), unique=True, index=True, nullable=False)
    email = Column(String(100), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)
    first_name = Column(String(50), default="")
    last_name = Column(String(50), default="")
    phone = Column(String(20), default="")
    city = Column(String(100), default="")
    role = Column(SAEnum(UserRole), default=UserRole.MILITANT)
    is_active = Column(Boolean, default=True)
    points = Column(Integer, default=0)
    avatar_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    actions = relationship("Action", back_populates="user", cascade="all, delete-orphan")
    contacts = relationship("VIPContact", back_populates="user", cascade="all, delete-orphan")
    badges = relationship("UserBadge", back_populates="user", cascade="all, delete-orphan")
    challenges = relationship("UserChallenge", back_populates="user", cascade="all, delete-orphan")
    messages = relationship("Message", back_populates="user", cascade="all, delete-orphan")


class Action(Base):
    __tablename__ = "actions"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    action_type = Column(SAEnum(ActionType), nullable=False)
    title = Column(String(200), default="")
    description = Column(Text, default="")
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    address = Column(String(500), default="")
    photo_url = Column(String(500), nullable=True)
    points_earned = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="actions")


class VIPContact(Base):
    __tablename__ = "vip_contacts"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    name = Column(String(100), nullable=False)
    title = Column(String(100), default="")
    organization = Column(String(200), default="")
    phone = Column(String(20), default="")
    email = Column(String(100), default="")
    notes = Column(Text, default="")
    contact_type = Column(SAEnum(ContactType), default=ContactType.AUTRE)
    status = Column(SAEnum(ContactStatus), default=ContactStatus.A_CONTACTER)
    last_contact_date = Column(DateTime, nullable=True)
    city = Column(String(100), default="")
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    user = relationship("User", back_populates="contacts")


class Badge(Base):
    __tablename__ = "badges"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, default="")
    icon = Column(String(10), default="🏆")
    color = Column(String(20), default="#3B82F6")
    criteria_type = Column(String(50))   # total_actions, action_type, points, contacts
    criteria_action_type = Column(String(50), nullable=True)
    criteria_value = Column(Integer, default=1)
    points_reward = Column(Integer, default=50)

    awarded_to = relationship("UserBadge", back_populates="badge")


class UserBadge(Base):
    __tablename__ = "user_badges"
    __table_args__ = (UniqueConstraint("user_id", "badge_id"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    badge_id = Column(Integer, ForeignKey("badges.id", ondelete="CASCADE"), nullable=False)
    awarded_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="badges")
    badge = relationship("Badge", back_populates="awarded_to")


class Challenge(Base):
    __tablename__ = "challenges"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(200), nullable=False)
    description = Column(Text, default="")
    icon = Column(String(10), default="🎯")
    action_type = Column(SAEnum(ActionType), nullable=True)
    target_count = Column(Integer, nullable=False)
    points_reward = Column(Integer, default=100)
    start_date = Column(DateTime, nullable=False)
    end_date = Column(DateTime, nullable=False)
    is_active = Column(Boolean, default=True)

    participants = relationship("UserChallenge", back_populates="challenge", cascade="all, delete-orphan")


class UserChallenge(Base):
    __tablename__ = "user_challenges"
    __table_args__ = (UniqueConstraint("user_id", "challenge_id"),)

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    challenge_id = Column(Integer, ForeignKey("challenges.id", ondelete="CASCADE"), nullable=False)
    progress = Column(Integer, default=0)
    completed = Column(Boolean, default=False)
    completed_at = Column(DateTime, nullable=True)

    user = relationship("User", back_populates="challenges")
    challenge = relationship("Challenge", back_populates="participants")


class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    content = Column(Text, nullable=False)
    room = Column(String(100), default="general")
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="messages")
