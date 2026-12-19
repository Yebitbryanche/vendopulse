from fastapi import FastAPI,  Depends
from contextlib import asynccontextmanager
from app.models.users import Users, Verification_Tokens, Store, Subscriptions
from app.models.inventory import Media, Products, ProductMedia, Post, PostMedia, Events, EventProducts, PostMedia
from app.models.transactions import Cart, CartItems, Order, OrderItems, Delivery, Payment
from app.models.chats import Conversation, Messages, Leads
from .db import create_db_and_tables, get_session
from sqlmodel import Session, text


@asynccontextmanager
async def lifespan(app:FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(lifespan=lifespan)

@app.get("/health/db")
def check_db_connection(session: Session = Depends(get_session)):
    session.exec(text("SELECT 1"))
    return {"status": "connected"}