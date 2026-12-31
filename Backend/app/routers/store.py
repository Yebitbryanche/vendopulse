from fastapi import APIRouter, status, HTTPException, UploadFile, File
from uuid import UUID
import logging
from sqlmodel import select
from app.db import SessionDep
from app.schemas.storeSchema import StoreCreate
from app.models.users import Users, Store, Subscriptions, StoreMedia
from app.models.inventory import Media
from app.helpers.file_upload import get_image_dimensions, upload_file_to_r2

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/app/stores", tags=["Store"])

# endpoint to create a store
"""
this endpoint is dependent on a user
"""
@router.post("/create", status_code=status.HTTP_201_CREATED)
def create_store(user_id:str, subscription_id:str, store:StoreCreate, session:SessionDep):

    user_id = UUID(user_id)
    subscription_id = UUID(subscription_id)

    user = session.exec(select(Users).where(Users.id == user_id)).first()

    subscription = session.exec(select(Subscriptions).where(Subscriptions.id == subscription_id )).first()

    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    if not subscription:
        raise HTTPException(status_code=404, detail="Subscription not found")


    new_store = Store(
        user_id=user_id,
        subscription_id=subscription_id,
        slug=store.slug,
        business_name=store.business_name,
        description=store.description,
        currency=store.currency
    )

    session.add(new_store)
    session.commit()
    session.refresh(new_store)

    return {"data":new_store,
            "response":status.HTTP_201_CREATED}

""" 
This endpoint is responsible for uploading media affiliated to this particular store 
"""
@router.post("/image/upload/{store_id}")
def upload_store_avatar(
    store_id: str,
    session: SessionDep,
    file: UploadFile = File(...),
):

    store_id = UUID(store_id)
    store = session.exec(select(Store).where(Store.id == store_id)).first()
    if not store:
        raise HTTPException(status_code=404, detail="Store not found")

    # 1. Validate image
    width, height = get_image_dimensions(file)
    if width is None or height is None:
        raise HTTPException(status_code=400, detail="Invalid image file")

    # 2. Upload image to Cloudflare R2
    image = upload_file_to_r2(file=file, folder="Images")

    # 3. Save metadata & link to store
    try:
        image_info = Media(
            r2_key=image["object_key"],
            mime_type=image["mime_type"],
            file_size_bytes=image["file_size"],
            width=width,
            height=height,
            uploaded_by=store.user_id,  # Use store.user_id if FK points to Users.id
        )
        session.add(image_info)
        session.flush()  # Ensures image_info.id is populated

        store.logo_media_id = image_info.id # update store_logo_id

        store_media = StoreMedia(
            store_id=store_id,
            media_id=image_info.id,
        )
        session.add(store_media)

        session.commit()
        session.refresh(image_info)
        return image_info

    except Exception as e:
        session.rollback()
        logger.exception("Failed to save store avatar metadata")
        raise HTTPException(
            status_code=500,
            detail=f"Unexpected error occurred: {str(e)}",
        ) from e