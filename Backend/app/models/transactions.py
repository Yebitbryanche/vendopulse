from sqlmodel import SQLModel, Field
from sqlalchemy import SmallInteger
import uuid
from enum import Enum
from datetime import datetime
from sqlalchemy import DateTime, Numeric, String, Text, func, text
from decimal import Decimal
from typing import Optional

class OrderStatus(str, Enum):
    PENDING = "pending"
    PAID = "paid"
    FULFILLED = "fulfilled"
    CANCELLED = "cancelled"


class DeliveryStatus(str, Enum):
    PREPARING = "preparing"
    IN_TRANSIT = "in_transit"
    DELIVERED = "delivered"


class PayableType(str, Enum):
    ORDER = "ORDER"
    SUBSCRIPTION = "SUBSCRIPTION"


class PaymentProvider(str, Enum):
    NOTCHPAY = "NotchPay"
    NKWA = "Nkwa"
    KORA = "Kora"
    PAYPAL = "PayPal"


class PaymentStatus(str, Enum):
    INITIATED = "initiated"
    SUCCESSFUL = "successful"
    FAILED = "failed"
    REFUNDED = "refunded"


# Cart Table
class Cart(SQLModel, table=True):
    __tablename__ = "Cart"

    id:uuid.UUID = Field(unique=True, default_factory=uuid.uuid4, primary_key=True, index=True, nullable=False)
    user_id:uuid.UUID = Field(nullable=False, foreign_key=('Users'))
    cart_session_token:str = Field(unique=True, nullable=True, index=True)

# Cart Items
class CartItems(SQLModel, table=True):
    __tablename__ = "CartItems"

    id:uuid.UUID = Field(
        unique=True, 
        default_factory=uuid.uuid4, 
        primary_key=True, 
        index=True, 
        nullable=False
    )
    cart_id:uuid.UUID = Field(
        foreign_key=("Cart.id"), 
        nullable=False
    )
    product_id:uuid.UUID = Field(
        foreign_key=('Products.id'), 
        nullable=False
    )
    quantity:int = Field(nullable=False)

# Orders
class Order(SQLModel, table=True):
    __tablename__ = "Orders"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        primary_key=True,
        sa_column_kwargs={"server_default": text("gen_random_uuid()")},
    )
    customer_id: uuid.UUID = Field(
        foreign_key="Users.id",
        nullable=False,
    )
    store_id: uuid.UUID = Field(
        foreign_key="Store.id",
        nullable=False,
    )
    order_status: OrderStatus = Field(
        default=OrderStatus.PENDING,
        nullable=False,
        sa_type=String(24),
        sa_column_kwargs={"server_default": "pending"},
    )
    total_amount: Decimal = Field(
        nullable=False,
        sa_type=Numeric(12, 2),
    )
    currency: str = Field(
        nullable=False,
        max_length=3,
    )
    created_at: datetime = Field(
        nullable=False,
        sa_type=DateTime(timezone=True),
        sa_column_kwargs={"server_default": func.now()},
    )

# Order Items
class OrderItem(SQLModel, table=True):
    __tablename__ = "Order_items"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        primary_key=True,
        sa_column_kwargs={"server_default": text("gen_random_uuid()")},
    )
    order_id: uuid.UUID = Field(
        foreign_key="Orders.id",
        nullable=False,
        ondelete="CASCADE",
    )
    product_id: Optional[uuid.UUID] = Field(
        default=None,
        foreign_key="Products.id",
        nullable=True,
        ondelete="SET NULL",
    )
    snapshot_name: str = Field(
        nullable=False,
        max_length=255,
    )
    snapshot_unit_price: Decimal = Field(
        nullable=False,
        sa_type=Numeric(12, 2),
    )
    quantity: int = Field(
        nullable=False,
    )


class Delivery(SQLModel, table=True):
    __tablename__ = "Deliveries"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        primary_key=True,
        sa_column_kwargs={"server_default": text("gen_random_uuid()")},
    )
    order_id: uuid.UUID = Field(
        foreign_key="Orders.id",
        nullable=False,
        unique=True,
    )
    courier_name: Optional[str] = Field(
        default=None,
        max_length=64,
        nullable=True,
    )
    tracking_reference: Optional[str] = Field(
        default=None,
        max_length=128,
        nullable=True,
    )
    shipping_address: str = Field(
        nullable=False,
        sa_type=Text,
    )
    delivery_status: DeliveryStatus = Field(
        default=DeliveryStatus.PREPARING,
        nullable=False,
        sa_type=String(24),
        sa_column_kwargs={"server_default": "preparing"},
    )
    dispatched_at: Optional[datetime] = Field(
        default=None,
        nullable=True,
        sa_type=DateTime(timezone=True),
    )
    delivered_at: Optional[datetime] = Field(
        default=None,
        nullable=True,
        sa_type=DateTime(timezone=True),
    )


class Payment(SQLModel, table=True):
    __tablename__ = "Payments"

    id: uuid.UUID = Field(
        default_factory=uuid.uuid4,
        primary_key=True,
        sa_column_kwargs={"server_default": text("gen_random_uuid()")},
    )
    payable_type: PayableType = Field(
        nullable=False,
        index=True,
        sa_type=String(32),
    )
    payable_id: uuid.UUID = Field(
        nullable=False,
        index=True,
    )
    provider: PaymentProvider = Field(
        nullable=False,
        sa_type=String(24),
    )
    provider_tx_id: Optional[str] = Field(
        default=None,
        max_length=128,
        unique=True,
        nullable=True,
    )
    amount: Decimal = Field(
        nullable=False,
        sa_type=Numeric(12, 2),
    )
    currency: str = Field(
        nullable=False,
        max_length=3,
    )
    payment_status: PaymentStatus = Field(
        default=PaymentStatus.INITIATED,
        nullable=False,
        sa_type=String(24),
        sa_column_kwargs={"server_default": "initiated"},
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