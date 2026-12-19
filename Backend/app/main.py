from fastapi import FastAPI
from .helpers.file_upload import upload_file_to_r2

app = FastAPI()

@app.get("/")
def app_running():
    return {"message":"application is running"}