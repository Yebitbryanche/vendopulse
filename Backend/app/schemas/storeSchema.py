# schema for shop creatoion
from sqlmodel import SQLModel
from pydantic import EmailStr
from uuid import UUID
from app.models.users import SubscriptionPlans


# shema for store creation
class StoreCreate(SQLModel):
    slug:str
    business_name:str
    description:str
    currency:str



# Subscription Schema
class SubscriptionCreate(SQLModel):
    plan_tier:SubscriptionPlans
    product_limit:int
    ai_image_limit:int
    ai_video_limit:int
    duration:int
    price:int