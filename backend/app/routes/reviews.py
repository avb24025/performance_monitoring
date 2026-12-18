from fastapi import APIRouter, Depends, HTTPException, status, Query
from typing import List, Optional
from app.schemas import ReviewCreate, ReviewOut, ReviewCreateResponse, ImproveCommentRequest, ImproveCommentResponse
from app.auth import require_manager, get_current_user
from app.database import get_supabase
from app.services.ai_service import generate_insights, improve_comment

router = APIRouter(prefix="/api/reviews", tags=["reviews"])


@router.post("/improve-comment", response_model=ImproveCommentResponse)
def improve_manager_comment(
    body: ImproveCommentRequest,
    current_user: dict = Depends(require_manager),
):
    improved = improve_comment(
        employee_name=body.employee_name,
        output_quality=body.output_quality,
        attendance=body.attendance,
        teamwork=body.teamwork,
        raw_comment=body.raw_comment,
    )
    if not improved:
        raise HTTPException(
            status_code=503,
            detail="AI comment improvement is temporarily unavailable. Please write your comment manually.",
        )
    return ImproveCommentResponse(improved_comment=improved)


@router.post("", response_model=ReviewCreateResponse, status_code=status.HTTP_201_CREATED)
def create_review(body: ReviewCreate, current_user: dict = Depends(require_manager)):
    db = get_supabase()

    # Look up employee name for AI prompt
    emp_result = db.table("employees").select("id,name").eq("id", body.employee_id).single().execute()
    if not emp_result.data:
        raise HTTPException(status_code=404, detail="Employee not found")
    employee_name = emp_result.data["name"]

    # Normalize review_month to first day of month
    month_str = body.review_month[:7] + "-01"

    # Check for duplicate review
    dup_check = (
        db.table("performance_reviews")
        .select("id")
        .eq("employee_id", body.employee_id)
        .eq("review_month", month_str)
        .execute()
    )
    if dup_check.data:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"A review for this employee already exists for {month_str[:7]}",
        )

    # Calculate overall score
    overall_score = round((body.output_quality + body.attendance + body.teamwork) / 3, 2)

    # Fetch previous reviews for AI context
    prev_result = (
        db.table("performance_reviews")
        .select("review_month,overall_score,output_quality,attendance,teamwork")
        .eq("employee_id", body.employee_id)
        .order("review_month", desc=False)
        .execute()
    )
    previous_reviews = prev_result.data or []

    # Generate AI insights (non-blocking: failure doesn't abort review save)
    ai_insights = generate_insights(
        employee_name=employee_name,
        output_quality=body.output_quality,
        attendance=body.attendance,
        teamwork=body.teamwork,
        overall_score=overall_score,
        manager_comment=body.manager_comment,
        previous_reviews=previous_reviews,
    )
    ai_available = ai_insights is not None

    # Persist review
    insert_data = {
        "employee_id": body.employee_id,
        "review_month": month_str,
        "output_quality": body.output_quality,
        "attendance": body.attendance,
        "teamwork": body.teamwork,
        "overall_score": overall_score,
        "manager_comment": body.manager_comment,
        "ai_insights": ai_insights,
    }
    result = db.table("performance_reviews").insert(insert_data).execute()
    if not result.data:
        raise HTTPException(status_code=500, detail="Failed to save review")

    saved = result.data[0]
    saved["review_month"] = str(saved["review_month"])[:10]

    message = "Review submitted successfully." if ai_available else "Review saved. AI insights are temporarily unavailable."

    return ReviewCreateResponse(review=saved, ai_available=ai_available, message=message)


@router.get("", response_model=List[ReviewOut])
def list_reviews(
    employee_id: Optional[str] = Query(None),
    current_user: dict = Depends(get_current_user),
):
    db = get_supabase()

    # Employees can only see their own reviews
    if current_user.get("role") == "employee":
        employee_id = current_user.get("employee_id")
        if not employee_id:
            return []

    query = db.table("performance_reviews").select("*").order("review_month", desc=True)
    if employee_id:
        query = query.eq("employee_id", employee_id)

    result = query.execute()
    reviews = result.data or []
    for r in reviews:
        if r.get("review_month"):
            r["review_month"] = str(r["review_month"])[:10]
    return reviews
