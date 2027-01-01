from typing import Optional
from sqlmodel import SQLModel, Field
from uuid import UUID
from datetime import datetime
from app.models.inventory import MediaMimeType, PostType
from app.models.inventory import ProductCategory,StoreKeepingIdentifire


# Product upload schema upoad schema

class ProductCreate(SQLModel):
    name:str
    description:str
    discount_price:Optional[int]
    stock_quantity: int
    sku: StoreKeepingIdentifire
    category: ProductCategory
    price_amount: int


# product media schema
class ProductMediaShema(SQLModel):
    r2_key:str
    mime_type:MediaMimeType
    file_size_bytes:int
    width:int
    height:int
    uploaded_by:UUID

class ProductUpdate(SQLModel):
    sku: str | None = None
    name: str | None = None
    description: str | None = None
    category: str | None = None
    price_amount: float | None = None
    discount_price: float | None = None
    stock_quantity: int | None = None
    is_published: bool | None = None



class ExtractedProductData(SQLModel):
    name: str = Field(description="Concise, catchy product title")
    description: str = Field(description="Clear marketing description based on the image")
    category: str = Field(description="Best matching category, e.g. electronics, fashion, home")
    suggested_price_amount: float = Field(description="Estimated numeric price, or 0 if unclear")
    stock_quantity: int = Field(default=1, description="Suggested initial stock quantity")
    sku:StoreKeepingIdentifire = Field(description="suggested initial stock keeping unit")

"""
the schema below represents the upload schema for a post
"""

class PostCreate(SQLModel):
    caption:str
    post_type:PostType


class StoreSummaryRead(SQLModel):
    id: UUID
    business_name: str
    slug: str | None = None
    logo_media_id: UUID | None = None
    logo_url: str | None = None


class MediaItemRead(SQLModel):
    id: UUID
    r2_key: str
    url: str
    mime_type: str | None = None
    width: int | None = None
    height: int | None = None
    file_length: float | None = None


class PostWithMediaRead(SQLModel):
    id: UUID
    store_id: UUID
    store:StoreSummaryRead
    caption: str | None = None
    post_type: str
    created_at: datetime
    expires_at: datetime | None = None
    media: list[MediaItemRead] = []


class PaginatedPostsResponse(SQLModel):
    items: list[PostWithMediaRead]
    total: int
    page: int
    limit: int
    total_pages: int
    has_next: bool
    has_prev: bool

class VideoPreviewRequest(SQLModel):
    prompt: str = Field(..., min_length=5, max_length=1000)
    model: str = Field(default="kling-3-omni")
    duration_seconds: int = Field(default=8, ge=3, le=15)
    aspect_ratio: str = Field(default="16:9")  # e.g. "9:16", "16:9", "1:1"
    resolution: str = Field(default="720p")


class VideoConfirmRequest(SQLModel):
    store_id: str
    preview_url: str
    caption: str = Field(..., min_length=1, max_length=2000)
    duration_seconds: int | None = None
    
