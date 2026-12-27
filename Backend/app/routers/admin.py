from fastapi import APIRouter
from app.schemas.storeSchema import SubscriptionCreate
from app.db import SessionDep
from app.models.users import Subscriptions, SubscriptionPlans


router = APIRouter(
    prefix="/admin",
    tags={"Admin"}
)

# function to create Subscription
@router.post("/subscription/create")
def createSubscription(subscription:SubscriptionCreate, session:SessionDep):
    new_subscription = Subscriptions(
        plan_tier=subscription.plan_tier,
        product_limit=subscription.product_limit,
        ai_image_limits=subscription.ai_image_limit,
        ai_video_limits=subscription.ai_video_limit,
        duration=subscription.duration,
        price=subscription.price
    )

    session.add(new_subscription)
    session.commit()
    session.refresh(new_subscription)

    return new_subscription