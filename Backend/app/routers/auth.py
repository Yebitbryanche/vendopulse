"""
auth.py — All authentication routes: register, verify OTP, and login.

Each route is a function that FastAPI calls when the matching HTTP request arrives.
FastAPI automatically reads the request body, validates it against the Pydantic
schema, and injects the database session — we just write the business logic.

ROUTES:
  POST /api/auth/register    → create account + send OTP SMS
  POST /api/auth/verify-otp  → confirm OTP → activate account
  POST /api/auth/login       → check credentials → return JWT token
"""

import os
from uuid import UUID
import logging
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, status, UploadFile, File
from pydantic import BaseModel, field_validator
from sqlmodel import select
from jose import jwt                    # python-jose: creates and reads JWT tokens
from argon2 import PasswordHasher       # for hashing and checking passwords
from argon2.exceptions import VerifyMismatchError

from app.db import SessionDep
from app.models.users import Users, OTP_Codes, UsersMedia
from app.models.inventory import Media
from app.helpers.file_upload import upload_file_to_r2, get_image_dimensions
from app.services.otp import generate_otp, hash_otp, verify_otp_hash, otp_expiry, send_otp

logger = logging.getLogger(__name__)

# ── Router ──────────────────────────────────────────────────────────────────
# APIRouter is like a mini-app; we mount it on the main app in main.py
router = APIRouter(prefix="/api/auth", tags=["Authentication"])

# ── Shared utilities ─────────────────────────────────────────────────────────
ph = PasswordHasher()

# JWT settings — loaded from environment variables
JWT_SECRET = os.getenv("JWT_SECRET", "change-this-secret-in-production")
JWT_ALGORITHM = "HS256"
JWT_EXPIRY_HOURS = 24 * 7   # token is valid for 7 days


def create_jwt(user_id: str, phone: str) -> str:
    """
    Builds a signed JWT token that the frontend stores and sends with every
    authenticated request.

    The token contains:
      sub  — the user's UUID (standard JWT "subject" field)
      phone — so the frontend can display it without an extra API call
      exp  — expiry timestamp (after this the token is rejected)
    """
    payload = {
        "sub": user_id,
        "phone": phone,
        "exp": datetime.now(timezone.utc) + timedelta(hours=JWT_EXPIRY_HOURS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


# ── Request body schemas ──────────────────────────────────────────────────────
# Pydantic models define exactly what JSON fields each endpoint expects.
# FastAPI validates the incoming request against these automatically.

class RegisterRequest(BaseModel):
    fullName: str
    phone: str          # E.164 format, e.g. "+237612345678"
    password: str

    @field_validator("phone")
    @classmethod
    def validate_phone(cls, v: str) -> str:
        if not v.startswith("+") or not v[1:].isdigit() or not (7 <= len(v) <= 16):
            raise ValueError("Phone must be in E.164 format, e.g. +237693424310")
        return v


class VerifyOtpRequest(BaseModel):
    phone: str
    otp: str            # the 5-digit code the user received via SMS


class LoginRequest(BaseModel):
    phone: str
    password: str


# ── Routes ───────────────────────────────────────────────────────────────────

@router.post("/register", status_code=status.HTTP_201_CREATED)
async def register(body: RegisterRequest, session: SessionDep):
    """
    STEP 1 — Create a new user account and send an OTP to their phone.

    What happens here:
      1. Check the phone number isn't already registered.
      2. Hash the password (we never store plain passwords).
      3. Save the new user row to the database (phone_verified = False).
      4. Generate a 5-digit OTP, hash it, save it to OTP_Codes table.
      5. Send the plain OTP to the user's phone via Firebase SMS.
    """

    # 1. Make sure this phone number isn't already taken
    existing = session.exec(select(Users).where(Users.phone == body.phone)).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="A user with this phone number already exists.",
        )

    # 2. Hash the password — argon2 is much safer than MD5/SHA
    hashed_password = ph.hash(body.password)

    # 3. Create and save the user (account is inactive until OTP is verified)
    new_user = Users(
        full_name=body.fullName,
        phone=body.phone,
        password_hash=hashed_password,
        phone_verified=False,           # will become True after OTP step
    )
    session.add(new_user)
    session.commit()
    session.refresh(new_user)           # reload to get the auto-generated id

    # 4. Generate OTP, hash it, and save to the OTP_Codes table
    plain_otp = generate_otp()          # e.g. "48291"
    otp_record = OTP_Codes(
        phone=body.phone,
        code_hash=hash_otp(plain_otp),  # store the hash, not the plain code
        expires_at=otp_expiry(),        # 10 minutes from now
    )
    session.add(otp_record)
    session.commit()

    # 5. Send the plain OTP via Firebase SMS — user will see it on their phone
    await send_otp(body.phone, plain_otp)

    return {"message": "Account created. OTP sent to your phone."}


@router.post("/verify-otp", status_code=status.HTTP_200_OK)
def verify_otp(body: VerifyOtpRequest, session: SessionDep):
    """
    STEP 2 — Verify the OTP the user received and activate their account.

    What happens here:
      1. Find the most recent unused, unexpired OTP for this phone number.
      2. Compare the submitted code against the stored hash.
      3. If correct, mark the OTP as used and the user as phone_verified.
    """

    # 1. Find the latest valid OTP record for this phone
    otp_record = session.exec(
        select(OTP_Codes)
        .where(OTP_Codes.phone == body.phone)
        .where(OTP_Codes.used == False)
        .where(OTP_Codes.expires_at > datetime.now(timezone.utc))
        .order_by(OTP_Codes.created_at.desc())   # get the newest one
    ).first()

    if not otp_record:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="OTP not found, expired, or already used. Please request a new one.",
        )

    # 2. Check the submitted code against the stored hash
    if not verify_otp_hash(body.otp, otp_record.code_hash):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Incorrect OTP code.",
        )

    # 3a. Mark the OTP record as used so it can't be reused
    otp_record.used = True
    session.add(otp_record)

    # 3b. Find the user and mark their phone as verified
    user = session.exec(select(Users).where(Users.phone == body.phone)).first()
    if not user:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found.")

    user.phone_verified = True
    user.updated_at = datetime.now(timezone.utc)
    session.add(user)
    session.commit()

    return {"message": "Phone verified successfully. You can now log in."}


@router.post("/login", status_code=status.HTTP_200_OK)
def login(body: LoginRequest, session: SessionDep):
    """
    STEP 3 — Authenticate the user and return a JWT token.

    What happens here:
      1. Find the user by phone number.
      2. Check the account is verified (OTP was completed).
      3. Verify the submitted password against the stored hash.
      4. Return a JWT token + basic user info.

    The frontend stores this token and sends it in the Authorization header
    for all future requests that require authentication.
    """

    # 1. Look up the user by phone
    user = session.exec(select(Users).where(Users.phone == body.phone)).first()

    # We give the same vague error for "user not found" and "wrong password"
    # to prevent attackers from discovering which phone numbers are registered
    invalid_credentials_error = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid phone number or password.",
    )

    if not user:
        raise invalid_credentials_error

    # 2. Block login if the user hasn't verified their phone yet
    if not user.phone_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Phone number not verified. Please complete OTP verification.",
        )

    # 3. Check the password — argon2 compares plain text against the stored hash
    try:
        ph.verify(user.password_hash, body.password)
    except VerifyMismatchError:
        raise invalid_credentials_error

    # 4. Build and return the JWT token along with basic user info
    token = create_jwt(str(user.id), user.phone)

    return {
        "token": token,
        "user": {
            "id": str(user.id),
            "fullName": user.full_name,
            "phone": user.phone,
            "phoneVerified": user.phone_verified,
        },
    }


@router.post("/upload/avatar", status_code=status.HTTP_200_OK)

def upload_product_media(
    user_id: str,
    session: SessionDep,
    file: UploadFile = File(...),
):
    """
    # this function sends the image to R2 and and stores the URL in the database
    # all media are sent to the Image folder on the cloud"""

    user_id = UUID(user_id)
    # 1. Verify user exists in DB
    user = session.exec(select(Users).where(Users.id == user_id)).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    # 2. Validate image
    width, height = get_image_dimensions(file)
    if width is None or height is None:
        raise HTTPException(status_code=400, detail="Invalid image file")

    # 3. Upload image to Cloudflare R2
    image = upload_file_to_r2(file=file, folder="Images")

    # 4. Save metadata & link to user
    try:
        image_info = Media(
            r2_key=image["object_key"],
            mime_type=image["mime_type"],
            file_size_bytes=image["file_size"],
            width=width,
            height=height,
            uploaded_by=user.id,
        )
        session.add(image_info)
        session.flush()  # Populates image_info.id

        user_media = UsersMedia(
            user_id=user_id,
            media_id=image_info.id,
        )
        session.add(user_media)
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
