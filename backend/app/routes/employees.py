from fastapi import APIRouter, Depends, HTTPException
from typing import List
from app.schemas import EmployeeOut, ReviewOut, EmployeeDashboardResponse
from app.auth import require_manager, require_employee, get_current_user
from app.database import get_supabase

router = APIRouter(prefix="/api/employees", tags=["employees"])


@router.get("", response_model=List[EmployeeOut])
def list_employees(current_user: dict = Depends(require_manager)):
    db = get_supabase()
    result = db.table("employees").select("*").order("name").execute()
    return result.data or []


@router.get("/me/reviews", response_model=List[ReviewOut])
def my_reviews(current_user: dict = Depends(require_employee)):
    employee_id = current_user.get("employee_id")
    if not employee_id:
        raise HTTPException(status_code=404, detail="Employee record not found")

    db = get_supabase()
    result = (
        db.table("performance_reviews")
        .select("*")
        .eq("employee_id", employee_id)
        .order("review_month", desc=True)
        .execute()
    )
    reviews = result.data or []
    # Normalize review_month to string
    for r in reviews:
        if r.get("review_month"):
            r["review_month"] = str(r["review_month"])[:10]
    return reviews
