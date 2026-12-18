from fastapi import APIRouter, HTTPException, status
from app.schemas import LoginRequest, LoginResponse
from app.auth import verify_manager, verify_employee, create_access_token

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest):
    email = body.email.strip().lower()
    password = body.password

    # Try manager first (hardcoded)
    manager = verify_manager(email, password)
    if manager:
        token = create_access_token({
            "sub": email,
            "role": "manager",
            "name": manager["name"],
            "employee_id": None,
        })
        return LoginResponse(
            access_token=token,
            role="manager",
            employee_id=None,
            name=manager["name"],
        )

    # Try employee (DB lookup + bcrypt verify)
    employee = verify_employee(email, password)
    if employee:
        token = create_access_token({
            "sub": email,
            "role": "employee",
            "name": employee["name"],
            "employee_id": employee["id"],
        })
        return LoginResponse(
            access_token=token,
            role="employee",
            employee_id=employee["id"],
            name=employee["name"],
        )

    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Invalid email or password",
    )
