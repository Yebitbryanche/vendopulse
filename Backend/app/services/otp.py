import random
import string
from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from datetime import datetime, timedelta, timezone

ph = PasswordHasher()
OTP_EXPIRY_MINUTES = 10


def generate_otp() -> str:
    return "".join(random.choices(string.digits, k=5))


def hash_otp(plain_otp: str) -> str:
    return ph.hash(plain_otp)


def verify_otp_hash(plain_otp: str, stored_hash: str) -> bool:
    try:
        ph.verify(stored_hash, plain_otp)
        return True
    except VerifyMismatchError:
        return False


def otp_expiry() -> datetime:
    return datetime.now(timezone.utc) + timedelta(minutes=OTP_EXPIRY_MINUTES)


async def send_otp(phone: str, otp_code: str) -> None:
    print(f"[DEV] OTP for {phone}: {otp_code}")
