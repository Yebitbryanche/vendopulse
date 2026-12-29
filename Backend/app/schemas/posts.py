from typing import Optional
from sqlmodel import SQLModel, Field
from uuid import UUID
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
    
