import math
import os
import logging
from uuid import UUID
from fastapi import APIRouter, status, HTTPException, UploadFile, Query
from sqlalchemy import func
from sqlmodel import select
from app.db import SessionDep
from app.schemas.posts import PostCreate, PostWithMediaRead, PaginatedPostsResponse, MediaItemRead, StoreSummaryRead
from app.models.users import Store
from app.models.inventory import Post, Media, PostMedia
from app.helpers.file_upload import upload_file_to_r2, get_image_dimensions, get_video_metadata
from dotenv import load_dotenv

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
def upload_post_media(file:UploadFile, post_id:str, session:SessionDep):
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
def upload_post_video(session:SessionDep, post_id:str, file:UploadFile):
    """
    image Upload for specific posts
    - endpoint: /api/posts/upload/video/{post_id}
    - parameters: file, post_id
    - method: POST"""

    post_id = UUID(post_id)
    post = session.exec(select(Post).where(Post.id == post_id)).first()
    store = session.exec(select(Store).where(Store.id == post.store_id)).first()
    uploaded_by = store.user_id

    if not post:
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


#___________________Get Posts_________________________________________

FILE_ACCESS_UR = os.getenv("FILE_ACCESS_UR", "").rstrip("/")


def build_media_url(r2_key: str) -> str:
    return f"{FILE_ACCESS_UR}/{r2_key.lstrip('/')}" if FILE_ACCESS_UR else r2_key


from sqlalchemy.orm import aliased

@router.get("/all", response_model=PaginatedPostsResponse)
def get_posts_with_media(
    session: SessionDep,
    page: int = Query(1, ge=1, description="Page number (starts at 1)"),
    limit: int = Query(10, ge=1, le=50, description="Number of posts per page"),
    store_id: UUID | None = Query(None, description="Optional filter by store"),
):
    # 1. Build base filter
    base_filter = []
    if store_id:
        base_filter.append(Post.store_id == store_id)

    # 2. Count total matching posts
    count_stmt = select(func.count()).select_from(Post)
    if base_filter:
        count_stmt = count_stmt.where(*base_filter)
    total = session.exec(count_stmt).one()

    total_pages = math.ceil(total / limit) if total > 0 else 0
    offset = (page - 1) * limit

    # 3. Fetch posts, their Store, and the Store's logo Media
    LogoMedia = aliased(Media)
    posts_stmt = (
        select(Post, Store, LogoMedia)
        .join(Store, Post.store_id == Store.id)
        .outerjoin(LogoMedia, Store.logo_media_id == LogoMedia.id)
        .order_by(Post.created_at.desc())
        .offset(offset)
        .limit(limit)
    )
    if base_filter:
        posts_stmt = posts_stmt.where(*base_filter)

    post_store_rows = session.exec(posts_stmt).all()

    # 4. Batch-load all media for the fetched posts in a single query
    media_by_post: dict[UUID, list[MediaItemRead]] = {}
    if post_store_rows:
        post_ids = [post.id for post, _, _ in post_store_rows]
        media_rows = session.exec(
            select(PostMedia.post_id, Media)
            .join(Media, PostMedia.media_id == Media.id)
            .where(PostMedia.post_id.in_(post_ids))
        ).all()

        for post_id, media in media_rows:
            media_by_post.setdefault(post_id, []).append(
                MediaItemRead(
                    id=media.id,
                    r2_key=media.r2_key,
                    url=build_media_url(media.r2_key),
                    mime_type=media.mime_type,
                    width=media.width,
                    height=media.height,
                    file_length=media.file_length,
                )
            )

    # 5. Assemble response
    items = [
        PostWithMediaRead(
            id=post.id,
            store_id=post.store_id,
            store=StoreSummaryRead(
                id=store.id,
                business_name=store.business_name,
                slug=store.slug,
                logo_media_id=store.logo_media_id,
                logo_url=build_media_url(logo_media.r2_key) if logo_media else None,
            ),
            caption=post.caption,
            post_type=post.post_type.value if hasattr(post.post_type, "value") else post.post_type,
            created_at=post.created_at,
            expires_at=post.expires_at,
            media=media_by_post.get(post.id, []),
        )
        for post, store, logo_media in post_store_rows
    ]

    return PaginatedPostsResponse(
        items=items,
        total=total,
        page=page,
        limit=limit,
        total_pages=total_pages,
        has_next=page < total_pages,
        has_prev=page > 1,
    )  