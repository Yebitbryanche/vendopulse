from sqlmodel import SQLModel, Field
from pydantic import EmailStr
import uuid
from enum import Enum
from datetime import datetime, timezone


#Field Enumeration Types
class Verification_Purpose(str, Enum):
    ACCESS = "access_token"
    VERIFICATION = "verification_token"

class SubscriptionPlans(str, Enum):
    FREE = "free"
    PRO = "pro"
    PREMIUM = "premium"

class SubscriptionStatus(str, Enum):
    ACTIVE = "active"
    CANCLED = "cancled"
    EXPIRED = "expired"



# application users
class Users(SQLModel, table=True):
    __tablename__ = "Users"

    id:uuid.UUID = Field(unique=True, default_factory=uuid.uuid4, primary_key=True, index=True, nullable=False)
    email:EmailStr = Field(unique=True, nullable=True,)
    phone:str = Field(unique=True, nullable=True)
    full_name:str = Field(unique=False, nullable=False)
    password_hash:str = Field(nullable=False)
    email_verified_at:datetime = Field(nullable=True)
    user_image_id:uuid.UUID = Field(foreign_key=("Media.id"), index=True, nullable=True)
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))
    updated_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))

# Verification Tokens
class Verification_Tokens(SQLModel, table=True):
    __tablename__= "Verification_Tokens"

    id:uuid.UUID = Field(unique=True, primary_key=True, default_factory=uuid.uuid4, nullable=False, index=True)
    user_id:uuid.UUID = Field(foreign_key=("Users.id"),index=True)
    token_hash:str = Field(nullable=False, index=True)
    purpose:Verification_Purpose = Field(nullable=False, default=Verification_Purpose.ACCESS)
    expires_at:datetime = Field(nullable=False)
    used_at:datetime = Field(nullable=True)
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))


######## Store Fronnts ###########

# Store
class Store(SQLModel, table=True):
    __tablename__ = "Stores"

    id:uuid.UUID = Field(unique=True, primary_key=True, default_factory=uuid.uuid4, nullable=False, index=True)
    user_id:uuid.UUID = Field(foreign_key=("Users.id"),index=True)
    subscription_id:uuid.UUID = Field(nullable=False, foreign_key=("Subscriptions.id"), unique=True)
    slug:str = Field(unique=True, nullable=False)
    business_name:str = Field(nullable=False)
    description:str = Field(nullable=True)
    logo_media_id:uuid.UUID = Field(foreign_key=("Media.id"), nullable=True, index=True)  # stores must have a logo or image cover
    currency:str = Field(nullable=False, default='FCFA')
    isactive:bool = Field(nullable=False, default=False)
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))
    updated_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))


#Subsrciptions  
class Subscriptions(SQLModel, table=True):
    __tablename__ = "Subscriptions"

    id:uuid.UUID = Field(unique=True, primary_key=True, default_factory=uuid.uuid4, nullable=False, index=True)
    plan_tier:SubscriptionPlans = Field(default=SubscriptionPlans.FREE, nullable=False)
    product_limit:int = Field(nullable=False, default=30)
    ai_image_limits:int = Field(nullable=False, default=10)
    ai_video_limits:int = Field(nullable=False, default=5)
    duration:int = Field(nullable=False, default=30) # duration of the video clip
    status:SubscriptionStatus = Field(nullable=False, default=SubscriptionStatus.ACTIVE)
    current_period_end:datetime = Field(nullable=True)
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))
    price:int = Field(nullable=False)