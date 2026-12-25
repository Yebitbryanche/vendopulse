from sqlmodel import SQLModel, Field
from sqlalchemy import SmallInteger
import uuid
from enum import Enum
from datetime import datetime, timezone
from sqlalchemy import DateTime, Numeric, String, Text, func, text
from decimal import Decimal
from typing import Optional


# conversation
class Conversation(SQLModel, table=True):
    __tablename__ = "Conversations"

    id:uuid.UUID = Field(
        primary_key=True, 
        nullable=False, 
        default_factory=uuid.uuid4, 
        default_factory=uuid.uuid4, 
    )
    customer_id:uuid.UUID = Field(
        foreign_key=("Users.id"),
        nullable=False
    )
    reciever_id:uuid.UUID = Field(
        foreign_key=("Users.id"),
        nullable=False
    )
    product_id:uuid.UUID = Field(
        foreign_key=("Products.id"),
        nullable=False
    )
    last_message_at:datetime = Field(
        nullable=False,
        default_factory=lambda: datetime.now(timezone.utc),
        index=True
    )
    created_at: datetime = Field(
        nullable=False,
        default_factory=lambda: datetime.now(timezone.utc),
    )


# Messages
class Messages(SQLModel, table=True):
    __tablename__ = "Messages"

    id:uuid.UUID = Field(
        primary_key=True, 
        nullable=False, 
        default_factory=uuid.uuid4, 
        default_factory=uuid.uuid4, 
    )
    conversation_id:uuid.UUID = Field(
        nullable=False,
        foreign_key=("Conversations.id")
    )
    sender_id:uuid.UUID = Field(
        nullable=False,
        foreign_key=("Users.id")
    )
    content:Optional[str] = Field(
        nullable=True
    )
    media_id:uuid.UUID = Field(foreign_key="Media.id")
    is_read:bool = Field(nullable=False, default=False)
    created_at: datetime = Field(
        nullable=False,
        default_factory=lambda: datetime.now(timezone.utc),
    )

# Leads
class Leads(SQLModel, table=True):
    __tablename__ = "Leads"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        default_factory=uuid.uuid4,
        primary_key=True,
    )
    lead_id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        foreign_key="Users.id",
        nullable=False,
    )
    vendor_id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        foreign_key="Users.id",
        nullable=False,
    )
    created_at: datetime = Field(
        nullable=False,
        default_factory=lambda:datetime(timezone.utc),
    )
    updated_at: datetime = Field(
        nullable=False,
        default_factory=lambda:datetime(timezone.utc),
    )

