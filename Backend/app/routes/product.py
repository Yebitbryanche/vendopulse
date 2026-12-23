from app.schemas.posts import ProductCreate, ProductMediaShema, ImageResponseSchema
from app.db import SessionDep
from uuid import UUID
from app.models.inventory import Products, Media
from app.helpers.file_upload import upload_file_to_r2, get_image_dimensions
from fastapi import APIRouter, HTTPException, UploadFile


router = APIRouter(
    prefix="/products",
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
# this function sends the image to R2 and and stores the URL in the database

@router.post("/upload/image")
def upload_productMedia(image_info:ProductMediaShema, session:SessionDep, user_id:str, file:UploadFile):
    user_id = UUID(user_id)

    if not user_id:
        raise HTTPException(detail="user_id not found", status_code=404)
    image_key = upload_file_to_r2(file=file, folder="Images")
    dimenssions = get_image_dimensions(file)
    
    width = dimenssions[0]
    height = dimenssions[-1]
    try:
        image_info = Media(
            r2_key=image_key,
            mime_type=image.mimeType,
            file_size_bytes=image.file_size,
            width=width,
            height=height,
            uploaded_by=user_id
        )

        session.add(image_info)
        session.commit()
        session.refresh(image_info)

        return image_info
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail="unexpected error occured"
        )

