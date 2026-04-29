from pydantic import BaseModel
from typing import Optional
import base64

class UserRegister(BaseModel):
    username: str
    email: str
    password: str
    palm_image: str  # base64 image

class UserLogin(BaseModel):
    username: str
    password: str
    palm_image: str  # base64 image

class AuthResponse(BaseModel):
    success: bool
    message: str
    token: Optional[str] = None
    user_id: Optional[int] = None

class User(BaseModel):
    id: int
    username: str
    email: str