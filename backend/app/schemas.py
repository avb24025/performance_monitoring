from pydantic import BaseModel, field_validator, EmailStr
from typing import Optional, List, Any
from datetime import date, datetime


# Auth
class LoginRequest(BaseModel):
    email: str
    password: str


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    role: str
    employee_id: Optional[str] = None
    name: str


# Employee
class EmployeeOut(BaseModel):
    id: str
    name: str
    email: str
    department: str
    role: str


# Review
class ReviewCreate(BaseModel):
    employee_id: str
    review_month: str  # "YYYY-MM-DD" first day of month
    output_quality: int
    attendance: int
    teamwork: int
    manager_comment: str

    @field_validator("output_quality", "attendance", "teamwork")
    @classmethod
    def score_range(cls, v: int) -> int:
        if not (1 <= v <= 5):
            raise ValueError("Score must be between 1 and 5")
        return v

    @field_validator("manager_comment")
    @classmethod
    def comment_not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Manager comment is required")
        return v.strip()


class AIInsights(BaseModel):
    summary: str
    strengths: List[str]
    improvement_areas: List[str]
    action_plan: List[str]


class ReviewOut(BaseModel):
    id: str
    employee_id: str
    review_month: str
    output_quality: int
    attendance: int
    teamwork: int
    overall_score: float
    manager_comment: str
    ai_insights: Optional[Any] = None
    created_at: Optional[str] = None


class ReviewCreateResponse(BaseModel):
    review: ReviewOut
    ai_available: bool
    message: str


class ImproveCommentRequest(BaseModel):
    employee_name: str
    output_quality: int
    attendance: int
    teamwork: int
    raw_comment: str

    @field_validator("output_quality", "attendance", "teamwork")
    @classmethod
    def score_range(cls, v: int) -> int:
        if not (1 <= v <= 5):
            raise ValueError("Score must be between 1 and 5")
        return v

    @field_validator("raw_comment")
    @classmethod
    def comment_not_empty(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Comment cannot be empty")
        return v.strip()


class ImproveCommentResponse(BaseModel):
    improved_comment: str


# Dashboard
class ManagerDashboardResponse(BaseModel):
    total_employees: int
    reviews_this_month: int
    employees: List[EmployeeOut]


class EmployeeDashboardResponse(BaseModel):
    employee: EmployeeOut
    latest_review: Optional[ReviewOut] = None
    reviews: List[ReviewOut]
