from fastapi import APIRouter, status, HTTPException, UploadFile
from uuid import UUID
import logging
from sqlmodel import select
from app.db import SessionDep
from app.schemas.posts import PostCreate
from app.models.users import Store
from app.models.inventory import Post, Media, PostMedia
from app.helpers.file_upload import upload_file_to_r2, get_image_dimensions, get_video_metadata
from dotenv import load_dotenv
from google import genai

load_dotenv()


logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/posts", tags=["Post Endpoints"])

@router.post("/create_post", status_code=status.HTTP_201_CREATED)
def crete_post(store_id:str, post:PostCreate, session:SessionDep ):
    """
    requires a store_id for post creation 
    """
    store_id = UUID(store_id)
    store = session.exec(select(Store).where(store_id == Store.id)).first()

    if not store:
        raise HTTPException(status_code=404, detail="store not found")

    new_post = Post(
        store_id=store_id,
        caption=post.caption,
        post_type=post.post_type
    ) 

    session.add(new_post)
    session.commit()
    session.refresh(new_post)

    return {"data":new_post,"status":status.HTTP_201_CREATED}


# post Media 

@router.post("/upload/media/{post_id}", status_code=status.HTTP_200_OK)
def upload_media(file:UploadFile, post_id:str, session:SessionDep):
    """
    image Upload for specific posts
    # endpoint: /api/posts/upload/media/{post_id}
    # parameters: file, post_id
    # method: POST"""

    post_id = UUID(post_id)

    post = session.exec(select(Post).where(Post.id == post_id)).first()
    store = session.exec(select(Store).where(Store.id == post.store_id)).first()
    uploaded_by = store.user_id

    if not post:
        raise HTTPException(detail="post not found", status_code=status.HTTP_404_NOT_FOUND)

    # get image dimensions 
    width, height = get_image_dimensions(file)
    if width is None or height is None:
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="could not get file dimensions")

    # Upload image to cloud flare R2
    image = upload_file_to_r2(file, folder="Images")

    # Save metadata and link to image in the database
    try:
        image_info = Media(
            r2_key=image["object_key"],
            mime_type=image["mime_type"],
            file_size_bytes=image["file_size"],
            width=width,
            height=height,
            uploaded_by=uploaded_by,          
        )

        session.add(image_info)
        session.flush()

        post_media = PostMedia(
            post_id=post_id,
            media_id=image_info.id
        )

        session.add(post_media)
        session.commit()
        session.refresh(image_info)

        return {"data":image_info,"status":status.HTTP_201_CREATED}
    except Exception as e:
        session.rollback()
        logger.exception("Failed to save image metadata")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"unexpected error occured {str(e)}"
        )from e


# video upload
# this function sends the image to R2 and and stores the URL in the database

@router.post("/upload/video/{post_id}", status_code=status.HTTP_200_OK)
def upload_productMedia(session:SessionDep, post_id:str, file:UploadFile):
    """
    image Upload for specific posts
    # endpoint: /api/posts/upload/video/{post_id}
    # parameters: file, post_id
    # method: POST"""

    post_id = UUID(post_id)
    post = session.exec(select(Post).where(Post.id == post_id)).first()
    store = session.exec(select(Store).where(Store.id == post.store_id)).first()
    uploaded_by = store.user_id

    if not post_id:
        raise HTTPException(detail="post not found", status_code=status.HTTP_400_BAD_REQUEST)
    
    video_meta_data = get_video_metadata(file)

    #1. Validate image
    if video_meta_data["width"] == None and video_meta_data["height"] == None :
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="Invalid video file")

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
            uploaded_by=uploaded_by
        )

        session.add(video_info)
        session.commit()

        post_media = PostMedia(
            post_id=post_id,
            media_id=video_info.id
        )

        session.add(post_media)
        session.commit()
        
        session.refresh(video_info)

        return {"data":video_info,"status":status.HTTP_201_CREATED}
    
    except Exception as e:
        session.rollback()
        logger.exception("failed to upload video metadata")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"unexpected error occured {str(e)}"
        ) from e


@router.get("/response")
def get_response():
    client = genai.Client()

    response = client.models.generate_content(
        model="gemini-4-hydrogen",
        contents="Write a 1-sentence product description for a wireless mechanical keyboard"
    )

    return response