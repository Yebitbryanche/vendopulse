from app.client.r2_client import s3_client, R2_BUCKET_NAME
import logging
import av
import uuid
from botocore.exceptions import BotoCoreError, ClientError
from fastapi import HTTPException, UploadFile
from PIL import Image, UnidentifiedImageError


logger = logging.getLogger(__name__)

# Size limits in bytes
MAX_IMAGE_SIZE = 5 * 1024 * 1024    # 5 MB
MAX_VIDEO_SIZE = 30 * 1024 * 1024   # 30 MB

ALLOWED_IMAGE_TYPES = {"image/jpeg", "image/png", "image/webp"}
ALLOWED_VIDEO_TYPES = {"video/mp4", "video/webm", "video/quicktime"}


# This function uploads images to the cloud 
# specify the folder path to either Image or Videos to store in either folders

def upload_file_to_r2(file: UploadFile, folder: str) -> dict:
    content_type = file.content_type or ""

    # 1. Determine allowed type & corresponding size limit
    if content_type in ALLOWED_IMAGE_TYPES:
        max_size = MAX_IMAGE_SIZE
        media_kind = "Image"
    elif content_type in ALLOWED_VIDEO_TYPES:
        max_size = MAX_VIDEO_SIZE
        media_kind = "Video"
    else:
        raise HTTPException(
            status_code=415,
            detail=f"Unsupported media type: {content_type or 'unknown'}",
        )

    # 2. Check actual file size (seek to end, read position, rewind)
    file.file.seek(0, 2)
    file_size = file.file.tell()
    file.file.seek(0)

    if file_size == 0:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty.",
        )

    if file_size > max_size:
        max_mb = max_size // (1024 * 1024)
        raise HTTPException(
            status_code=413,
            detail=f"{media_kind} exceeds the maximum allowed size of {max_mb} MB.",
        )

    # 3. Build object key and upload
    extension = (
        file.filename.split(".")[-1]
        if file.filename and "." in file.filename
        else "bin"
    )
    object_key = f"{folder}/{uuid.uuid4()}.{extension}"

    # 4. Upload the file to the cloud
    try:
        s3_client.upload_fileobj(
            Fileobj=file.file,
            Bucket=R2_BUCKET_NAME,
            Key=object_key,
            ExtraArgs={"ContentType": content_type},
        )
        return {
            "object_key": object_key,
            "mime_type": content_type,
            "file_size": file_size,
        }

    except ClientError as e:
        error_code = e.response.get("Error", {}).get("Code", "Unknown")
        error_msg = e.response.get("Error", {}).get("Message", str(e))
        logger.error("R2 ClientError [%s]: %s", error_code, error_msg)
        raise HTTPException(
            status_code=502,
            detail=f"Storage upload failed ({error_code}): {error_msg}",
        ) from e

    except BotoCoreError as e:
        logger.error("R2 BotoCoreError: %s", e)
        raise HTTPException(
            status_code=502,
            detail=f"Storage connection error: {str(e)}",
        ) from e

    except Exception as e:
        logger.exception("Unexpected error during R2 upload")
        raise HTTPException(
            status_code=500,
            detail="Unexpected error while uploading file.",
        ) from e




######## function to get image dimension
def get_image_dimensions(file:UploadFile) -> tuple[int | None, int | None]:
    file.file.seek(0)
    try:
        with Image.open(file.file) as img:
            return img.size  # (width, height)
    except UnidentifiedImageError:
        return None, None
    finally:
        file.file.seek(0)


################# function to get video metadata

def get_video_metadata(file: UploadFile) -> dict[str, int | float | str | None]:
    file.file.seek(0)
    try:
        with av.open(file.file) as container:
            if not container.streams.video:
                return {
                    "width": None,
                    "height": None,
                    "duration": None,
                    "resolution": None,
                }

            stream = container.streams.video[0]
            width = stream.width
            height = stream.height

            # container.duration is in microseconds; convert to seconds
            duration = (
                round(container.duration / av.time_base, 2)
                if container.duration is not None
                else None
            )

            resolution = f"{width}x{height}" if width and height else None

            return {
                "width": width,
                "height": height,
                "duration": duration,
                "resolution": resolution,
            }
    except av.FFmpegError:
        return {
            "width": None,
            "height": None,
            "duration": None,
            "resolution": None,
        }
    finally:
        # Rewind so upload_fileobj() uploads the full video to R2
        file.file.seek(0)