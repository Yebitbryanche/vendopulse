from fastapi import APIRouter, HTTPException
from app.schemas.userSchema import UserCreate
from app.schemas.storeSchema import StoreCreate 
from app.db import SessionDep
from uuid import UUID
from app.models.users import Users, Store


router = APIRouter(
    prefix="/users",
    tags=["Users"]
)

# Endpoint to create USer
@router.post("/create")
def createUser(user:UserCreate, session:SessionDep)->UserCreate:

    user = Users(
        email=user.email,
        phone=user.phone,
        full_name=user.full_name,
        password_hash=user.password_hash
    )

    if not user.full_name:
        raise HTTPException(status_code=404, detail="could not read the value for full name")
    if not user.password_hash:
        raise HTTPException(status_code=404, detail="could not read the value for password ")


    session.add(user)
    session.commit()
    session.refresh(user)

    return user


# create store as a user
@router.post("/store/{user_id}/{subscription_id}")
def createStore(store:StoreCreate, session:SessionDep, user_id:str, subscription_id:str)-> StoreCreate:
    user_id = UUID(user_id)
    subscription_id = UUID(subscription_id)

    if not user_id:
        raise HTTPException(status_code=404, detail="user not found, required for store creation")
    if not subscription_id:
        raise HTTPException(status_code=404, detail="Subscription plan not found, required for store creation")
    
    store = Store(
        user_id=user_id,
        subscription_id=subscription_id,
        slug=store.slug,
        business_name=store.business_name,
        description=store.description,
        currency=store.currency
    )

    session.add(store)
    session.commit()
    session.refresh(store)

    return store
