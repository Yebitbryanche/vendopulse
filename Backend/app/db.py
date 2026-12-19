import os
from fastapi import Depends
from sqlmodel import create_engine, SQLModel, Session
from typing import Annotated
from dotenv import load_dotenv

load_dotenv()

# getting database URL from .env file
DATABASE_URL:str = os.getenv("DATABASE_URL")

engine  = create_engine(DATABASE_URL, echo=True)

# function to create database and tables 
def create_db_and_tables():
    SQLModel.metadata.create_all(engine)

def get_session():
    with Session(engine) as session:
        yield session

SessionDep = Annotated[Session, Depends(get_session)]