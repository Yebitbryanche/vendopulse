from sqlmodel import SQLModel
from pydantic import EmailStr
from uuid import UUID

# schema for user creation
class UserCreate(SQLModel):
    email:EmailStr
    phone:str
    full_name:str
    password_hash:str



