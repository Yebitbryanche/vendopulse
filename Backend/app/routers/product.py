from app.schemas.posts import ProductCreate
from typing import Optional
from app.db import SessionDep
from uuid import UUID
from app.models.inventory import Products, Media
from app.helpers.file_upload import upload_file_to_r2, get_image_dimensions, get_video_metadata
from fastapi import APIRouter, HTTPException, UploadFile, File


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

@router.post("/upload/image/{product_id}")
def upload_productMedia(session:SessionDep, product_id:str, file:UploadFile):
    product_id = UUID(product_id)

    if not product_id:
        raise HTTPException(detail="product_id not found", status_code=404)
    
    width, height = get_image_dimensions(file)

    #1. Validate image
    if width == None and height == None :
        raise HTTPException(status_code=400, detail="Invalid image file")

    #2. upload image to cloud flare r2
    image = upload_file_to_r2(file=file, folder="Images")

    #3. return structure for image metadata
    try:
        image_info = Media(
            r2_key=image["object_key"],
            mime_type=image["mime_type"],
            file_size_bytes=image["file_size"],
            width=width,
            height=height,
            uploaded_by=product_id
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



# video upload
# this function sends the image to R2 and and stores the URL in the database

@router.post("/upload/video/{product_id}")
def upload_productMedia(session:SessionDep, product_id:str, file:UploadFile):
    
    product_id = UUID(product_id)

    if not product_id:
        raise HTTPException(detail="product_id not found", status_code=404)
    
    video_meta_data = get_video_metadata(file)

    #1. Validate image
    if video_meta_data["width"] == None and video_meta_data["height"] == None :
        raise HTTPException(status_code=400, detail="Invalid video file")

    #2. upload image to cloud flare r2
    video = upload_file_to_r2(file=file, folder="Videos")

    #3. return structure for image metadata
    try:
        video_info = Media(
            r2_key=video["object_key"],
            mime_type=video["mime_type"],
            file_size_bytes=video["file_size"],
            width=video_meta_data["width"],
            height=video_meta_data["height"],
            duration=video_meta_data["duration"],
            uploaded_by=product_id
        )

        session.add(video_info)
        session.commit()
        session.refresh(video_info)

        return video_info
    
    except Exception as e:
        raise HTTPException(
            status_code=500,
            detail="unexpected error occured"
        )

