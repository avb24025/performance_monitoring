from fastapi import APIRouter, Depends, HTTPException
from datetime import date
from app.schemas import ManagerDashboardResponse, EmployeeDashboardResponse, EmployeeOut, ReviewOut
from app.auth import require_manager, require_employee
from app.database import get_supabase

router = APIRouter(prefix="/api/dashboard", tags=["dashboard"])


@router.get("/manager", response_model=ManagerDashboardResponse)
def manager_dashboard(current_user: dict = Depends(require_manager)):
    db = get_supabase()

    # Total employees (exclude manager accounts)
    emp_result = db.table("employees").select("*").order("name").execute()
    employees = emp_result.data or []

    # Reviews submitted this calendar month
    today = date.today()
    month_start = f"{today.year}-{today.month:02d}-01"
    reviews_result = (
        db.table("performance_reviews")
        .select("id")
        .gte("review_month", month_start)
        .execute()
    )
    reviews_count = len(reviews_result.data or [])

    return ManagerDashboardResponse(
        total_employees=len(employees),
        reviews_this_month=reviews_count,
        employees=employees,
    )


@router.get("/employee", response_model=EmployeeDashboardResponse)
def employee_dashboard(current_user: dict = Depends(require_employee)):
    employee_id = current_user.get("employee_id")
    if not employee_id:
        raise HTTPException(status_code=404, detail="Employee record not found")

    db = get_supabase()

    # Get employee details
    emp_result = db.table("employees").select("*").eq("id", employee_id).single().execute()
    if not emp_result.data:
        raise HTTPException(status_code=404, detail="Employee not found")

    # Get all reviews ordered newest first
    reviews_result = (
        db.table("performance_reviews")
        .select("*")
        .eq("employee_id", employee_id)
        .order("review_month", desc=True)
        .execute()
    )
    reviews = reviews_result.data or []
    for r in reviews:
        if r.get("review_month"):
            r["review_month"] = str(r["review_month"])[:10]

    latest_review = reviews[0] if reviews else None

    return EmployeeDashboardResponse(
        employee=emp_result.data,
        latest_review=latest_review,
        reviews=reviews,
    )
