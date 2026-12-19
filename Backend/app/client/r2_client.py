import os
import boto3
from botocore.config import Config
from dotenv import load_dotenv

load_dotenv()

ACCESS_KEY_ID = os.getenv("ACCESS_KEY_ID")
SECRET_ACCESS_KEY = os.getenv("SECRET_ACCESS_KEY")
R2_BUCKET_NAME = os.getenv("R2_BUCKET_NAME")
ACCOUNT_ID = os.getenv("ACCOUNT_ID")

# S3 client
s3_client = boto3.client(
    service_name="s3",
    endpoint_url = f"https://{ACCOUNT_ID}.r2.cloudflarestorage.com",
    aws_access_key_id = ACCESS_KEY_ID,
    aws_secret_access_key = SECRET_ACCESS_KEY,
    region_name = "auto",
    config=Config(
        signature_version="s3v4",
        s3={"addressing_style": "path"},
    ),
)