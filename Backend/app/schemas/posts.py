from typing import Optional
from sqlmodel import SQLModel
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

"""
the schema below represents the upload schema for a post
"""

class PostCreate(SQLModel):
    caption:str
    post_type:PostType
    
