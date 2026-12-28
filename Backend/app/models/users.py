"""
users.py — Database table definitions for all user-related models.

SQLModel lets us define Python classes that are BOTH:
  - Pydantic models  → validates data coming in (e.g. from API requests)
  - SQLAlchemy models → maps to actual MySQL database tables

HOW TO READ THESE:
  Each class = one database table.
  Each Field() = one column in that table.
  foreign_key="TableName.column" = a link to another table's row.
"""

from sqlmodel import SQLModel, Field
from pydantic import EmailStr
import uuid
from enum import Enum
from datetime import datetime, timezone


def _utcnow() -> datetime:
    return datetime.now(timezone.utc)


# ── Enumerations ──────────────────────────────────────────────────────────────
# Enums restrict a column to a fixed set of allowed string values.
# The database will reject any value not in the list.

class Verification_Purpose(str, Enum):
    ACCESS = "access_token"
    VERIFICATION = "verification_token"

class SubscriptionPlans(str, Enum):
    FREE = "free"
    PRO = "pro"
    PREMIUM = "premium"

class SubscriptionStatus(str, Enum):
    ACTIVE = "active"
    CANCELLED = "cancelled"
    EXPIRED = "expired"


# ── Users ─────────────────────────────────────────────────────────────────────

class Users(SQLModel, table=True):
    """
    One row per registered user.

    phone_verified starts as False. It becomes True only after the user
    successfully enters the OTP we sent to their phone.
    """
    # uuid4 (no parentheses!) is passed as a callable — SQLModel calls it
    # each time a new row is created, giving every user a unique id.
    # BUG IN ORIGINAL: uuid.uuid4() WITH parentheses runs once at import time,
    # meaning every user would get the exact same id. Fixed here.
    __tablename__ = "Users"

    id:uuid.UUID = Field(unique=True, default_factory=uuid.uuid4, primary_key=True, index=True, nullable=False)
    email:EmailStr = Field(unique=True, nullable=True,)
    phone:str = Field(unique=True, nullable=True)
    full_name:str = Field(unique=False, nullable=False)
    password_hash:str = Field(nullable=False)
    email_verified_at:datetime = Field(nullable=True)
    phone_verified: bool = Field(default=False, nullable=False)  # True after OTP confirmed
    user_image_id:uuid.UUID = Field(foreign_key=("Media.id"), index=True, nullable=True)
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))
    updated_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))


# Users media
class UsersMedia(SQLModel, table=True):
    __tablename__ = "UserMedia"

    user_id:uuid.UUID = Field(foreign_key=("Users.id"), primary_key=True)
    media_id:uuid.UUID = Field(foreign_key=("Media.id"), primary_key=True)
    display_order:int = Field(default=0, nullable=False, sa_column_kwargs={"server_default": "0"},)



# ── OTP_Codes ─────────────────────────────────────────────────────────────────

class OTP_Codes(SQLModel, table=True):
    """
    Stores hashed one-time passwords temporarily.

    On registration:
      1. We generate a random 5-digit code (e.g. "48291").
      2. We hash it with argon2 and save the hash here.
      3. We send the plain code to the user's phone via Firebase SMS.

    On verification:
      1. User submits the code they received.
      2. We hash what they typed and compare it to code_hash.
      3. If they match AND the code hasn't expired AND used=False → success.
      4. We set used=True so the code can't be reused.
    """
    __tablename__ = "OTP_Codes"

    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True, nullable=False)
    phone: str = Field(index=True, nullable=False)      # which phone number this OTP belongs to
    code_hash: str = Field(nullable=False)              # hashed OTP — never store plain codes
    expires_at: datetime = Field(nullable=False)        # OTP is invalid after this datetime
    used: bool = Field(default=False, nullable=False)   # True once successfully verified
    created_at: datetime = Field(default_factory=_utcnow, nullable=False)


# ── Verification_Tokens ───────────────────────────────────────────────────────

class Verification_Tokens(SQLModel, table=True):
    """Long-lived tokens for email verification or password reset (future use)."""
    __tablename__ = "Verification_Tokens"

    id:uuid.UUID = Field(unique=True, primary_key=True, default_factory=uuid.uuid4, nullable=False, index=True)
    user_id:uuid.UUID = Field(foreign_key=("Users.id"),index=True)
    token_hash:str = Field(nullable=False, index=True)
    purpose:Verification_Purpose = Field(nullable=False, default=Verification_Purpose.ACCESS)
    expires_at:datetime = Field(nullable=False)
    used_at:datetime = Field(nullable=True)
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))


# ── Store & Subscriptions ─────────────────────────────────────────────────────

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

# Store media
class StoreMedia(SQLModel, table=True):
    __tablename__ = "StoreMedia"

    store_id:uuid.UUID = Field(foreign_key=("Stores.id"), primary_key=True)
    media_id:uuid.UUID = Field(foreign_key=("Media.id"), primary_key=True)
    display_order:int = Field(default=0, nullable=False, sa_column_kwargs={"server_default": "0"},)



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
