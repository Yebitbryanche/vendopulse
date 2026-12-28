from uuid import UUID
from typing import Optional
from sqlmodel import select
from fastapi import APIRouter, HTTPException, UploadFile, File
import logging

from app.db import SessionDep
from app.schemas.posts import ProductCreate
from app.models.inventory import Products, Media, ProductMedia
from app.models.users import Store
from app.helpers.file_upload import upload_file_to_r2, get_image_dimensions, get_video_metadata

logger = logging.getLogger(__name__)

router = APIRouter(
    prefix="/api/products",
    tags=["Products"]
)

@router.post("/upload")
# Function to create a product liasting
def createProduct( product:ProductCreate, session:SessionDep, store_id:str) -> ProductCreate:

    store_id = UUID(store_id)

    if not store_id:
        raise HTTPException(status_code=404, detail=f"store id not found")
    
    new_product = Products(
        store_id=store_id,
        name=product.name,
        description = product.description,
        price_amount=product.price_amount,
        dicount = product.discount_price,
        stock_quantity= product.stock_quantity,
        sku=product.sku,
        category=product.category
    )

    session.add(new_product)
    session.commit()
    session.refresh(new_product)

    return new_product


# product image upload

@router.post("/upload/image/{product_id}")
def upload_product_media(
    product_id: str,
    session: SessionDep,
    file: UploadFile = File(...),
):
    """
    # this function sends the image to R2 and and stores the URL in the database
    # all media are sent to the Image folder on the cloud"""

    product_id = UUID(product_id)
    # 1. Verify product exists in DB
    product = session.exec(select(Products).where(Products.id == product_id)).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")

    # (Optional) Look up the store to get the real user_id if Media.uploaded_by -> Users.id
    store = session.exec(select(Store).where(Store.id == product.store_id)).first()
    uploaded_by_id = store.user_id if store else None

    # 2. Validate image
    width, height = get_image_dimensions(file)
    if width is None or height is None:
        raise HTTPException(status_code=400, detail="Invalid image file")

    # 3. Upload image to Cloudflare R2
    image = upload_file_to_r2(file=file, folder="Images")

    # 4. Save metadata & link to product
    try:
        image_info = Media(
            r2_key=image["object_key"],
            mime_type=image["mime_type"],
            file_size_bytes=image["file_size"],
            width=width,
            height=height,
            uploaded_by=uploaded_by_id,
        )
        session.add(image_info)
        session.flush()  # Populates image_info.id

        product_media = ProductMedia(
            product_id=product_id,
            media_id=image_info.id,
        )
        session.add(product_media)
        session.commit()
        session.refresh(image_info)

        return image_info

    except Exception as e:
        session.rollback()
        logger.exception("Failed to save product media metadata")
        raise HTTPException(
            status_code=500,
            detail=f"Unexpected error occurred: {str(e)}",
        ) from e
