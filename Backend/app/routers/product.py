import logging
from uuid import UUID
from google import genai
from google.genai import types
from sqlmodel import select
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, status
from datetime import datetime, timezone
from sqlalchemy.exc import IntegrityError

from app.db import SessionDep
from app.schemas.posts import ProductCreate, ExtractedProductData, ProductUpdate
from app.models.inventory import Products, Media, ProductMedia
from app.models.users import Store
from app.helpers.file_upload import upload_file_to_r2, get_image_dimensions, get_video_metadata

logger = logging.getLogger(__name__)
client = genai.Client()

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


#________________________ product image upload_______________________________________________________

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


# _______________________ AI product upload _____________________________________________________

@router.post("/product-from-image")
async def create_product_from_image(
    session: SessionDep,
    store_id: str,
    file: UploadFile = File(...),
    user_prompt: str = Form(""),          # Optional extra note, e.g. "Price is 25,000 XAF"
):
    """
    This Endpoint is responsible for creating product information and storing media metada 
    as well as product metadata into the database
    """
    try:
        # 1. Verify store and get real owner user_id for Media.uploaded_by FK
        store_id = UUID(store_id)
        store = session.exec(select(Store).where(Store.id == store_id)).first()
        if not store:
            raise HTTPException(status_code=404, detail="Store not found")

        image_bytes = await file.read()
        mime_type = file.content_type or "image/jpeg"

        # 2._____________Ask Gemini Vision to extract structured product details from the image____________________-
        response = client.models.generate_content(
            model="gemini-helium", # client will be able to choose in the future
            contents=[
                types.Part.from_bytes(data=image_bytes, mime_type=mime_type),
                (
                    "Analyze this product image and extract accurate product listing details. Price should be location based "
                    f"Additional user instructions: {user_prompt or 'None'}"
                ),
            ],
            config=types.GenerateContentConfig(
                response_mime_type="application/json",
                response_schema=ExtractedProductData,
            ),
        )

        extracted = ExtractedProductData.model_validate_json(response.text)

        # 3. Save the extracted Product into MySQL
        new_product = Products(
            store_id=store.id,
            name=extracted.name,
            description=extracted.description,
            price_amount=extracted.suggested_price_amount,
            category=extracted.category,
            stock_quantity=extracted.stock_quantity,
            is_published=True,
        )
        session.add(new_product)
        session.flush()

        # 4. Upload the user's ORIGINAL image to Cloudflare R2 & link to Product
        # get image dimensions 
        width, height = get_image_dimensions(file)
        if width is None or height is None:
            raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="could not get file dimensions")

        # Upload image to cloud flare R2
        image = upload_file_to_r2(file, folder="Images")

        # Stores image metadata to the database
        original_media = Media(
            r2_key=image["object_key"],
            mime_type=image["mime_type"],
            file_size_bytes=image["file_size"],
            width=width,
            height=height,
            uploaded_by=store.user_id, 
        )
        session.add(original_media)
        session.flush()

        # add the product media credentials for lookup
        session.add(ProductMedia(product_id=new_product.id, media_id=original_media.id))

        session.commit()
        session.refresh(new_product)

        return {
            "product": new_product,
            "original_media_key": image["object_key"],
        }

    except HTTPException:
        session.rollback()
        raise

    except ValueError:
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid store_id UUID format.",
        )

    except Exception as e:
        session.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected error occurred: {str(e)}",
        ) from e


# _______________________ Edit Product Listing __________________________________

@router.patch("/edit/{product_id}", status_code=status.HTTP_200_OK)
def edit_product(
    product_id: str,
    product_update: ProductUpdate,
    session: SessionDep,
):
    """
    Partially update an existing product. Only fields provided in the request body
    are updated.
    """
    product_id = UUID(product_id)
    product = session.exec(select(Products).where(Products.id == product_id)).first()
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found.",
        )

    # Extract only the fields the client actually sent
    update_data = product_update.model_dump(exclude_unset=True)
    if not update_data:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No fields provided to update.",
        )

    try:
        for key, value in update_data.items():
            setattr(product, key, value)

        # Keep updated_at current if your model has it
        product.updated_at = datetime.now(timezone.utc)

        session.add(product)
        session.commit()
        session.refresh(product)

        return product

    except IntegrityError as e:
        session.rollback()
        logger.error("Integrity error updating product %s: %s", product_id, e)
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Update conflicts with an existing record or constraint.",
        ) from e

    except Exception as e:
        session.rollback()
        logger.exception("Unexpected error updating product %s", product_id)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Unexpected error occurred: {str(e)}",
        ) from e