from sqlmodel import SQLModel, Field
from sqlalchemy import SmallInteger
import uuid
from enum import Enum
from datetime import datetime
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
        sa_column_kwargs={"server_default": text("gen_random_uuid()")}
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
        default_factory=datetime.now(),
        index=True
    )
    created_at: datetime = Field(
        nullable=False,
        default_factory=datetime.now(),
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={"server_default": func.now()},
    )


# Messages
class Messages(SQLModel, table=True):
    __tablename__ = "Messages"

    id:uuid.UUID = Field(
        primary_key=True, 
        nullable=False, 
        default_factory=uuid.uuid4, 
        sa_column_kwargs={"server_default": text("gen_random_uuid()")}
    )
    conversation_id:uuid.UUID = Field(
        nullable=False,
        foreign_key=("Conversation.id")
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
        default_factory=datetime.now(),
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={"server_default": func.now()},
    )

# Leads
class Lead(SQLModel, table=True):
    __tablename__ = "Leads"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        primary_key=True,
        sa_column_kwargs={"server_default": text("gen_random_uuid()")},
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
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={"server_default": func.now()},
    )
    updated_at: datetime = Field(
        nullable=False,
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={
            "server_default": func.now(),
            "onupdate": func.now(),
        },
    )

