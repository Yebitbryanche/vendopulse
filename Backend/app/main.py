from fastapi import FastAPI,  Depends
from contextlib import asynccontextmanager
from app.models.users import Users, Verification_Tokens, Store, Subscriptions
from app.models.inventory import Media, Products, ProductMedia, Post, PostMedia, Events, EventProducts, PostMedia
from app.models.transactions import Cart, CartItems, Order, OrderItems, Delivery, Payment
from app.models.chats import Conversation, Messages, Leads
from .db import create_db_and_tables, get_session
from sqlmodel import Session, text
from app.schemas.posts import ProductCreate
from app.db import SessionDep
from app.routes import product, users, admin
from app.models.inventory import Products


@asynccontextmanager
async def lifespan(app:FastAPI):
    create_db_and_tables()
    yield


app = FastAPI(lifespan=lifespan)

@app.get("/sample/")
def getSample():
    return {"message":"hello, world"}

app.include_router(product.router)
app.include_router(users.router)
app.include_router(admin.router)