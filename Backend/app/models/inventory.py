from sqlmodel import SQLModel, Field
from sqlalchemy import SmallInteger
import uuid
from enum import Enum
from datetime import datetime, timezone

# Enum Types
class MediaMimeType(str, Enum):
    JPEG = "image/jpeg"
    PNG = "image/png"
    WEBP = "image/webp"
    MP4 = "video/mp4"
    PDF = "application/pdf"

class StoreKeepingIdentifire(str, Enum):
    KILOS = "kg"
    PICIES = "pcs"
    CARTONS = "cartons"
    LITERS = "liters"

class ProductCategory(str, Enum):
    ELECTRONICS = "electronics"
    FASHION = "fashion"
    HOME_AND_LIVING = "home_and_living"
    BEAUTY_AND_CARE = "beauty_and_care"
    HEALTH_AND_WELLNESS = "health_and_wellness"
    FOOD_AND_BEVERAGE = "food_and_beverage"
    SPORTS_AND_OUTDOORS = "sports_and_outdoors"
    BOOKS_AND_MEDIA = "books_and_media"
    TOYS_AND_GAMES = "toys_and_games"
    AUTOMOTIVE = "automotive"
    DIGITAL_GOODS = "digital_goods"
    SERVICES = "services"
    OTHER = "other"

class PostType(str, Enum):
    STATUS = "status"
    REEL = "reel"
    STANDARD = "standard"



# media Assets
class Media(SQLModel, table=True):
    __tablename__  = "Media"

    id:uuid.UUID = Field(unique=True, default_factory=uuid.uuid4, primary_key=True, index=True, nullable=False)
    r2_key:str = Field(unique=True, nullable=False)
    mime_type:MediaMimeType = Field(nullable=False, default=MediaMimeType.PNG)
    file_size_bytes:int = Field(nullable=False)
    width:int = Field(nullable=True)
    height:int = Field(nullable=True)
    blurhash:str = Field(nullable=True)
    file_length:int = Field(nullable=True)
    uploaded_by:uuid.UUID = Field(foreign_key=("Users.id"))
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))


# Products
class Products(SQLModel, table=True):
    __tablename__ = "Products"

    id:uuid.UUID = Field(unique=True, default_factory=uuid.uuid4, primary_key=True, index=True, nullable=False)
    store_id:uuid.UUID = Field(unique=True, nullable=False, foreign_key=("Stores.id"))
    sku:StoreKeepingIdentifire = Field(nullable=False, default=StoreKeepingIdentifire.PICIES)
    name:str = Field(nullable=False, index=True)
    description:str = Field(nullable=False)
    category:ProductCategory = Field(default=ProductCategory.OTHER, index=True, nullable=False)
    price_amount:int = Field(nullable=False)
    discount_price:int = Field(nullable=True)
    stock_quantity:int = Field(nullable=False, default=0)
    is_published:bool = Field(nullable=False, default=True)
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))
    updated_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))

# product media
class ProductMedia(SQLModel, table=True):
    __tablename__ = "ProductMedia"

    product_id:uuid.UUID = Field(foreign_key=("Products.id"), primary_key=True)
    media_id:uuid.UUID = Field(foreign_key=("Media.id"), primary_key=True)
    display_order:int = Field(default=0, nullable=False, sa_type=SmallInteger, sa_column_kwargs={"server_default": "0"},)



############## Posts And User Feed ##############

# post Table
class Post(SQLModel, table=True):
    __tablename__ = "Posts"

    id:uuid.UUID = Field(unique=True, default_factory=uuid.uuid4, primary_key=True, index=True, nullable=False)
    store_id:uuid.UUID = Field(nullable=False, foreign_key=("Stores.id"))
    caption:str = Field(nullable=True)
    post_type:PostType = Field(nullable=False, default=PostType.STANDARD)
    expires_at:datetime = Field(nullable=True, index=True)
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))

#post media
class PostMedia(SQLModel, table=True):
    __tablename__ = "PostMedia"

    post_id:uuid.UUID = Field(foreign_key=("Posts.id"), primary_key=True)
    media_id:uuid.UUID = Field(foreign_key=("Media.id"), primary_key=True)
    display_order:int = Field(default=0, nullable=False, sa_type=SmallInteger, sa_column_kwargs={"server_default": "0"},)

# Weekly Events
class Events(SQLModel, table=True):
    __tablename__ = "Events"

    id:uuid.UUID = Field(unique=True, default_factory=uuid.uuid4, primary_key=True, index=True, nullable=False)
    user_id:uuid.UUID = Field(nullable=False, foreign_key=("Users.id"))
    store_id:uuid.UUID = Field(nullable=False, foreign_key=("Stores.id"))
    title:str = Field(nullable=False)
    event_quota:int = Field(nullable=True, default=1 )
    starts_at:datetime = Field(nullable=False, index=True)
    ends_at :datetime = Field(nullable=False, index=True)
    created_at:datetime = Field(nullable=False, default_factory=lambda: datetime.now(timezone.utc))

# Event Products 
class EventProducts(SQLModel, table=True):
    __tablename__ = "EventProducts"

    id:uuid.UUID = Field(unique=True, default_factory=uuid.uuid4, primary_key=True, index=True, nullable=False)
    event_id:uuid.UUID = Field(foreign_key=("Events.id"),primary_key=True, nullable=False)
    product_name:str = Field(nullable=False, index=True)
    product_description:str = Field(nullable=False)



#Event Products media
class EventProductMedia(SQLModel, table=True):
    __tablename__ = "EventProduct_Media"

    EventProduct_id:uuid.UUID = Field(foreign_key=("EventProducts.id"), primary_key=True)
    media_id:uuid.UUID = Field(foreign_key=("Media.id"), primary_key=True)
    display_order:int = Field(default=0, nullable=False, sa_type=SmallInteger, sa_column_kwargs={"server_default": "0"},)
