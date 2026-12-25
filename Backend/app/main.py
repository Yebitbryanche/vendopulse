"""
main.py — Application entry point.

FastAPI reads this file to build the web server.
We do three things here:
  1. Configure CORS so the frontend (running on localhost:5173) can call our API.
  2. Register all route groups (routers).
  3. Create database tables on startup if they don't exist yet.
"""

from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

# Import all table models so SQLModel knows about them when creating tables
from app.models.users import Users, OTP_Codes, Verification_Tokens, Store, Subscriptions
from app.models.inventory import Media, Products, ProductMedia, Post, PostMedia, Events, EventProducts, EventProductMedia
from app.models.transactions import Cart, CartItems, Order, OrderItems, Delivery, Payment
from app.models.chats import Conversation, Messages, Leads
from .db import create_db_and_tables, get_session
from sqlmodel import Session, text
from app.schemas.posts import ProductCreate
from app.db import SessionDep
from app.routes import product, users, admin
from app.models.inventory import Products

from app.db import create_db_and_tables, get_session, SessionDep
from app.routers import auth                # our authentication routes
from sqlmodel import Session, text
from fastapi import Depends


# ── Startup / Shutdown lifecycle ─────────────────────────────────────────────

@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Code before `yield` runs once when the server starts.
    Code after `yield` runs once when the server shuts down.
    We use this to create database tables automatically.
    """
    create_db_and_tables()   # creates any missing tables in MySQL
    yield


# ── Create the FastAPI application ───────────────────────────────────────────
app = FastAPI(
    title="VendoPulse API",
    version="1.0.0",
    lifespan=lifespan,
)
# CORS middleware is added here via the constructor so it wraps the entire app.
# This ensures preflight OPTIONS requests are handled before hitting any route.
#
# CORS = Cross-Origin Resource Sharing — a browser security rule that blocks
# requests from one origin (localhost:5173) to another (localhost:8000) unless
# the server explicitly says it's allowed.


app.add_middleware(
    CORSMiddleware,
    # Both origins needed: browsers may use either localhost or 127.0.0.1
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],  # explicit, not wildcard
    allow_headers=["Content-Type", "Authorization", "Accept"],  # explicit headers
)


# ── Mount Routers ─────────────────────────────────────────────────────────────
# Each router is a group of related routes defined in its own file.
# include_router() attaches all routes from that file to the main app.

app.include_router(auth.router)   # mounts /api/auth/register, /api/auth/login, etc.
app.include_router(product.router)
app.include_router(users.router)
app.include_router(admin.router)


# ── Health Check ─────────────────────────────────────────────────────────────

@app.get("/health/db", tags=["Health"])
def check_db_connection(session: Session = Depends(get_session)):
    """Quick endpoint to confirm the database connection is alive."""
    session.exec(text("SELECT 1"))
    return {"status": "connected"}
