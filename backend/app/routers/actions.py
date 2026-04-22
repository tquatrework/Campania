from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import Optional
import shutil, uuid, os
from ..database import get_db
from ..models import User, Action, ActionType
from ..schemas import ActionOut, ActionStats
from ..auth import get_current_user
from ..config import settings
from ..services.gamification import get_action_points, check_and_award_badges, update_challenges

router = APIRouter(prefix="/api/actions", tags=["actions"])


@router.post("", response_model=ActionOut, status_code=201)
async def create_action(
    action_type: ActionType = Form(...),
    title: str = Form(""),
    description: str = Form(""),
    latitude: Optional[float] = Form(None),
    longitude: Optional[float] = Form(None),
    address: str = Form(""),
    photo: Optional[UploadFile] = File(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    photo_url = None
    if photo and photo.filename:
        if photo.content_type not in ("image/jpeg", "image/png", "image/webp", "image/gif"):
            raise HTTPException(status_code=400, detail="Format non supporté")
        ext = photo.filename.rsplit(".", 1)[-1] if "." in photo.filename else "jpg"
        filename = f"action_{current_user.id}_{uuid.uuid4().hex[:8]}.{ext}"
        path = os.path.join(settings.UPLOAD_DIR, filename)
        with open(path, "wb") as f:
            shutil.copyfileobj(photo.file, f)
        photo_url = f"/uploads/{filename}"

    points = get_action_points(action_type)
    action = Action(
        user_id=current_user.id,
        action_type=action_type,
        title=title,
        description=description,
        latitude=latitude,
        longitude=longitude,
        address=address,
        photo_url=photo_url,
        points_earned=points,
    )
    db.add(action)
    current_user.points += points
    db.commit()
    db.refresh(action)

    check_and_award_badges(current_user, db)
    update_challenges(current_user, action_type, db)
    db.refresh(action)
    return action


@router.get("", response_model=list[ActionOut])
def list_actions(
    action_type: Optional[ActionType] = Query(None),
    user_id: Optional[int] = Query(None),
    limit: int = Query(50, le=200),
    offset: int = Query(0),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    q = db.query(Action)
    if action_type:
        q = q.filter(Action.action_type == action_type)
    if user_id:
        q = q.filter(Action.user_id == user_id)
    return q.order_by(Action.created_at.desc()).offset(offset).limit(limit).all()


@router.get("/map", response_model=list[ActionOut])
def map_actions(
    action_type: Optional[ActionType] = Query(None),
    db: Session = Depends(get_db),
    _: User = Depends(get_current_user),
):
    q = db.query(Action).filter(Action.latitude.isnot(None), Action.longitude.isnot(None))
    if action_type:
        q = q.filter(Action.action_type == action_type)
    return q.order_by(Action.created_at.desc()).limit(500).all()


@router.get("/stats", response_model=ActionStats)
def action_stats(
    user_id: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    target_id = user_id or current_user.id
    rows = (
        db.query(Action.action_type, func.count(Action.id))
        .filter(Action.user_id == target_id)
        .group_by(Action.action_type)
        .all()
    )
    counts = {atype: cnt for atype, cnt in rows}
    return ActionStats(
        total=sum(counts.values()),
        affichage=counts.get(ActionType.AFFICHAGE, 0),
        boitage=counts.get(ActionType.BOITAGE, 0),
        marche=counts.get(ActionType.MARCHE, 0),
        reunion=counts.get(ActionType.REUNION, 0),
        social=counts.get(ActionType.SOCIAL, 0),
        autre=counts.get(ActionType.AUTRE, 0),
    )


@router.get("/my", response_model=list[ActionOut])
def my_actions(
    limit: int = Query(20, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    return (
        db.query(Action)
        .filter(Action.user_id == current_user.id)
        .order_by(Action.created_at.desc())
        .limit(limit)
        .all()
    )


@router.delete("/{action_id}", status_code=204)
def delete_action(action_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    action = db.query(Action).filter(Action.id == action_id).first()
    if not action:
        raise HTTPException(status_code=404, detail="Action introuvable")
    if action.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Non autorisé")
    db.delete(action)
    db.commit()
