"""Authentication API routes"""
from fastapi import APIRouter, HTTPException, status
from app.schemas import UserRegister, UserLogin, TokenResponse
from app.services.auth import hash_password, verify_password, create_access_token
from app.database import get_supabase

router = APIRouter(prefix="/auth", tags=["Authentication"])

# In-memory user store for demo (use Supabase Auth in production)
_users_store: dict = {}


@router.post("/register", response_model=TokenResponse)
async def register(user: UserRegister):
    """Register a new user."""
    if user.email in _users_store:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email already registered",
        )

    hashed = hash_password(user.password)
    user_data = {
        "email": user.email,
        "password_hash": hashed,
        "full_name": user.full_name,
        "role": user.role,
    }
    _users_store[user.email] = user_data

    token = create_access_token({
        "sub": user.email,
        "role": user.role,
        "name": user.full_name,
    })

    return TokenResponse(
        access_token=token,
        user={"email": user.email, "name": user.full_name, "role": user.role},
    )


@router.post("/login", response_model=TokenResponse)
async def login(credentials: UserLogin):
    """Login with email and password."""
    user_data = _users_store.get(credentials.email)

    if not user_data or not verify_password(credentials.password, user_data["password_hash"]):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password",
        )

    token = create_access_token({
        "sub": user_data["email"],
        "role": user_data["role"],
        "name": user_data["full_name"],
    })

    return TokenResponse(
        access_token=token,
        user={
            "email": user_data["email"],
            "name": user_data["full_name"],
            "role": user_data["role"],
        },
    )


@router.post("/demo-login", response_model=TokenResponse)
async def demo_login(role: str = "patient"):
    """Quick demo login without registration (for hackathon demo)."""
    demo_users = {
        "patient": {
            "email": "patient@demo.omnicare.ai",
            "name": "Demo Patient",
            "role": "patient",
        },
        "doctor": {
            "email": "doctor@demo.omnicare.ai",
            "name": "Dr. Demo",
            "role": "doctor",
        },
        "admin": {
            "email": "admin@demo.omnicare.ai",
            "name": "Admin",
            "role": "admin",
        },
    }

    user = demo_users.get(role, demo_users["patient"])
    token = create_access_token({"sub": user["email"], **user})

    return TokenResponse(access_token=token, user=user)
