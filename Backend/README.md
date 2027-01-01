# Backend Setup Guide

This guide walks through setting up and running the FastAPI backend locally with MySQL and Cloudflare R2 storage.

## Prerequisites

- **Python 3.13+**
- **MySQL** server running locally (e.g., MySQL Server, XAMPP, or WAMP)
- **Cloudflare R2** bucket and S3-compatible API token (with *Object Read & Write* permissions)

## 1. Navigate to the Backend Directory
```bash
cd backend
```

```bash
# for windows users
python -m venv venv
.\venv\Scripts\Activate.ps1

# for linux and mac users
python3 -m venv venv
source venv/bin/activate


pip install -r requirements.txt
```

# Database (local MySQL without password)
DATABASE_URL=mysql+pymysql://root@localhost:3306/vendopulse

# Cloudflare R2 (use the S3 API Access Key ID & Secret, not the REST API token)

ACCOUNT_ID=your_cloudflare_account_id
ACCESS_KEY_ID=your_32_char_access_key_id
SECRET_ACCESS_KEY=your_64_char_secret_access_key
R2_BUCKET_NAME=vendopulse
R2_PUBLIC_DOMAIN=[https://{ACCOUNT_ID}.r2.cloudflarestorage.com](https://pub-xxxx.r2.dev)

# For AI video generation
// # use this email to signin
- email yebitbryanche@gmail.com

```bash
irm https://raw.githubusercontent.com/OpenArt-AI/cli/main/install.ps1 | iex

# then run
openart login
```