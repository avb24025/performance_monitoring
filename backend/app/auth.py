from datetime import datetime, timedelta
from typing import Optional
from jose import JWTError, jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from passlib.context import CryptContext
from app.config import get_settings

security = HTTPBearer()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

# Manager is still hardcoded — no manager table needed
MANAGER_CREDENTIALS = {
    "email": "manager@crystal.com",
    "password": "manager123",
    "name": "Alex Manager",
    "role": "manager",
}


def verify_password(plain: str, hashed: str) -> bool:
    return pwd_context.verify(plain, hashed)


def verify_manager(email: str, password: str) -> Optional[dict]:
    if (
        email == MANAGER_CREDENTIALS["email"]
        and password == MANAGER_CREDENTIALS["password"]
    ):
        return MANAGER_CREDENTIALS
    return None


def verify_employee(email: str, password: str) -> Optional[dict]:
    """Look up employee by email in Supabase and verify bcrypt password."""
    from app.database import get_supabase
    db = get_supabase()
    result = (
        db.table("employees")
        .select("id, name, email, department, role, password_hash")
        .eq("email", email)
        .eq("role", "employee")
        .single()
        .execute()
    )
    if not result.data:
        return None
    employee = result.data
    password_hash = employee.get("password_hash")
    if not password_hash:
        return None
    if not verify_password(password, password_hash):
        return None
    return employee


def create_access_token(data: dict) -> str:
    settings = get_settings()
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=settings.jwt_expire_minutes)
    to_encode["exp"] = expire
    return jwt.encode(to_encode, settings.jwt_secret_key, algorithm=settings.jwt_algorithm)


def decode_token(token: str) -> dict:
    settings = get_settings()
    try:
        payload = jwt.decode(
            token, settings.jwt_secret_key, algorithms=[settings.jwt_algorithm]
        )
        return payload
    except JWTError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired token",
        )


def get_current_user(
    credentials: HTTPAuthorizationCredentials = Depends(security),
) -> dict:
    return decode_token(credentials.credentials)


def require_manager(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "manager":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Manager access required",
        )
    return current_user


def require_employee(current_user: dict = Depends(get_current_user)) -> dict:
    if current_user.get("role") != "employee":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Employee access required",
        )
    return current_user
