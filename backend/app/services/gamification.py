from sqlalchemy.orm import Session
from datetime import datetime
from ..models import User, Action, VIPContact, Badge, UserBadge, UserChallenge, ActionType


POINTS_PER_ACTION = {
    ActionType.AFFICHAGE: 20,
    ActionType.BOITAGE: 15,
    ActionType.MARCHE: 10,
    ActionType.REUNION: 25,
    ActionType.SOCIAL: 5,
    ActionType.AUTRE: 5,
}

CONTACT_POINTS = 30


def get_action_points(action_type: ActionType) -> int:
    return POINTS_PER_ACTION.get(action_type, 5)


def seed_badges(db: Session) -> None:
    if db.query(Badge).count() > 0:
        return

    badges = [
        Badge(name="Première action", description="Tu as réalisé ta première action !", icon="🌟", color="#F59E0B",
              criteria_type="total_actions", criteria_value=1, points_reward=10),
        Badge(name="En route", description="10 actions réalisées", icon="🚀", color="#3B82F6",
              criteria_type="total_actions", criteria_value=10, points_reward=50),
        Badge(name="Militant confirmé", description="50 actions réalisées", icon="💪", color="#8B5CF6",
              criteria_type="total_actions", criteria_value=50, points_reward=200),
        Badge(name="Héros de terrain", description="100 actions réalisées", icon="🏆", color="#EF4444",
              criteria_type="total_actions", criteria_value=100, points_reward=500),
        Badge(name="Afficheur", description="Première pose d'affiche", icon="📌", color="#EC4899",
              criteria_type="action_type", criteria_action_type="affichage", criteria_value=1, points_reward=20),
        Badge(name="Maître de l'affichage", description="20 poses d'affiches", icon="🖼️", color="#EC4899",
              criteria_type="action_type", criteria_action_type="affichage", criteria_value=20, points_reward=100),
        Badge(name="Boîteur", description="Premier boîtage réalisé", icon="📬", color="#10B981",
              criteria_type="action_type", criteria_action_type="boitage", criteria_value=1, points_reward=20),
        Badge(name="Facteur de la victoire", description="20 boîtages réalisés", icon="📭", color="#10B981",
              criteria_type="action_type", criteria_action_type="boitage", criteria_value=20, points_reward=100),
        Badge(name="Au marché", description="Première présence au marché", icon="🛒", color="#F97316",
              criteria_type="action_type", criteria_action_type="marche", criteria_value=1, points_reward=20),
        Badge(name="Orateur", description="Première réunion organisée", icon="🎤", color="#6366F1",
              criteria_type="action_type", criteria_action_type="reunion", criteria_value=1, points_reward=25),
        Badge(name="Influenceur", description="Première action sur les réseaux", icon="📱", color="#0EA5E9",
              criteria_type="action_type", criteria_action_type="social", criteria_value=1, points_reward=10),
        Badge(name="Carnet d'adresses", description="Premier contact VIP ajouté", icon="📒", color="#84CC16",
              criteria_type="contacts", criteria_value=1, points_reward=30),
        Badge(name="Réseau VIP", description="10 contacts VIP répertoriés", icon="🤝", color="#84CC16",
              criteria_type="contacts", criteria_value=10, points_reward=100),
        Badge(name="100 points", description="100 points cumulés", icon="💯", color="#FBBF24",
              criteria_type="points", criteria_value=100, points_reward=0),
        Badge(name="500 points", description="500 points cumulés", icon="⭐", color="#FBBF24",
              criteria_type="points", criteria_value=500, points_reward=0),
    ]
    db.add_all(badges)
    db.commit()


def check_and_award_badges(user: User, db: Session) -> list[Badge]:
    all_badges = db.query(Badge).all()
    already_awarded = {ub.badge_id for ub in user.badges}
    newly_awarded = []

    action_count = db.query(Action).filter(Action.user_id == user.id).count()
    contact_count = db.query(VIPContact).filter(VIPContact.user_id == user.id).count()

    for badge in all_badges:
        if badge.id in already_awarded:
            continue

        earned = False
        if badge.criteria_type == "total_actions":
            earned = action_count >= badge.criteria_value
        elif badge.criteria_type == "action_type":
            type_count = db.query(Action).filter(
                Action.user_id == user.id,
                Action.action_type == badge.criteria_action_type
            ).count()
            earned = type_count >= badge.criteria_value
        elif badge.criteria_type == "contacts":
            earned = contact_count >= badge.criteria_value
        elif badge.criteria_type == "points":
            earned = user.points >= badge.criteria_value

        if earned:
            ub = UserBadge(user_id=user.id, badge_id=badge.id)
            db.add(ub)
            user.points += badge.points_reward
            newly_awarded.append(badge)

    if newly_awarded:
        db.commit()
    return newly_awarded


def update_challenges(user: User, action_type: ActionType, db: Session) -> None:
    now = datetime.utcnow()
    active_challenges = db.query(UserChallenge).join(UserChallenge.challenge).filter(
        UserChallenge.user_id == user.id,
        UserChallenge.completed == False,
    ).all()

    for uc in active_challenges:
        ch = uc.challenge
        if not ch.is_active or ch.end_date < now:
            continue
        if ch.action_type is None or ch.action_type == action_type:
            uc.progress += 1
            if uc.progress >= ch.target_count:
                uc.completed = True
                uc.completed_at = now
                user.points += ch.points_reward

    db.commit()
