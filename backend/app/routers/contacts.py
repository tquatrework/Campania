from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from datetime import datetime
from typing import Optional
from ..database import get_db
from ..models import User, VIPContact, ContactStatus
from ..schemas import VIPContactCreate, VIPContactUpdate, VIPContactOut
from ..auth import get_current_user
from ..services.gamification import check_and_award_badges

router = APIRouter(prefix="/api/contacts", tags=["contacts"])


@router.post("", response_model=VIPContactOut, status_code=201)
def create_contact(
    contact_in: VIPContactCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    contact = VIPContact(user_id=current_user.id, **contact_in.model_dump())
    db.add(contact)
    current_user.points += 30
    db.commit()
    db.refresh(contact)
    check_and_award_badges(current_user, db)
    return contact


@router.get("", response_model=list[VIPContactOut])
def list_contacts(
    status: Optional[ContactStatus] = Query(None),
    search: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    q = db.query(VIPContact).filter(VIPContact.user_id == current_user.id)
    if status:
        q = q.filter(VIPContact.status == status)
    if search:
        q = q.filter(
            VIPContact.name.ilike(f"%{search}%") |
            VIPContact.organization.ilike(f"%{search}%") |
            VIPContact.city.ilike(f"%{search}%")
        )
    return q.order_by(VIPContact.name).all()


@router.get("/{contact_id}", response_model=VIPContactOut)
def get_contact(contact_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    contact = db.query(VIPContact).filter(
        VIPContact.id == contact_id,
        VIPContact.user_id == current_user.id,
    ).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact introuvable")
    return contact


@router.patch("/{contact_id}", response_model=VIPContactOut)
def update_contact(
    contact_id: int,
    update: VIPContactUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    contact = db.query(VIPContact).filter(
        VIPContact.id == contact_id,
        VIPContact.user_id == current_user.id,
    ).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact introuvable")

    for field, value in update.model_dump(exclude_none=True).items():
        setattr(contact, field, value)
    contact.updated_at = datetime.utcnow()
    db.commit()
    db.refresh(contact)
    return contact


@router.delete("/{contact_id}", status_code=204)
def delete_contact(contact_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    contact = db.query(VIPContact).filter(
        VIPContact.id == contact_id,
        VIPContact.user_id == current_user.id,
    ).first()
    if not contact:
        raise HTTPException(status_code=404, detail="Contact introuvable")
    db.delete(contact)
    db.commit()
