from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from ..database import get_db
from ..models import User, Badge, UserBadge, Challenge, UserChallenge
from ..schemas import BadgeOut, UserBadgeOut, ChallengeCreate, ChallengeOut, UserChallengeOut
from ..auth import get_current_user, require_admin

router = APIRouter(prefix="/api/gamification", tags=["gamification"])


@router.get("/badges", response_model=list[BadgeOut])
def list_all_badges(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    return db.query(Badge).all()


@router.get("/my-badges", response_model=list[UserBadgeOut])
def my_badges(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return current_user.badges


@router.get("/challenges", response_model=list[ChallengeOut])
def list_challenges(db: Session = Depends(get_db), _: User = Depends(get_current_user)):
    now = datetime.utcnow()
    return db.query(Challenge).filter(Challenge.is_active == True, Challenge.end_date >= now).all()


@router.get("/my-challenges", response_model=list[UserChallengeOut])
def my_challenges(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return current_user.challenges


@router.post("/challenges/{challenge_id}/join", response_model=UserChallengeOut, status_code=201)
def join_challenge(
    challenge_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    challenge = db.query(Challenge).filter(Challenge.id == challenge_id, Challenge.is_active == True).first()
    if not challenge:
        raise HTTPException(status_code=404, detail="Challenge introuvable")
    if datetime.utcnow() > challenge.end_date:
        raise HTTPException(status_code=400, detail="Ce challenge est terminé")

    existing = db.query(UserChallenge).filter(
        UserChallenge.user_id == current_user.id,
        UserChallenge.challenge_id == challenge_id,
    ).first()
    if existing:
        raise HTTPException(status_code=400, detail="Déjà inscrit à ce challenge")

    uc = UserChallenge(user_id=current_user.id, challenge_id=challenge_id)
    db.add(uc)
    db.commit()
    db.refresh(uc)
    return uc


@router.post("/challenges", response_model=ChallengeOut, status_code=201)
def create_challenge(
    challenge_in: ChallengeCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_admin),
):
    challenge = Challenge(**challenge_in.model_dump())
    db.add(challenge)
    db.commit()
    db.refresh(challenge)
    return challenge
