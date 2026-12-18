import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.requests import Request
from starlette.responses import Response
from app.routes import auth, employees, reviews, dashboard

app = FastAPI(title="Crystal People Lite API", version="1.0.0")


def is_allowed_origin(origin: str) -> bool:
    if not origin:
        return False
    allowed = [
        "http://localhost:5173",
        "http://127.0.0.1:5173",
    ]
    if origin in allowed:
        return True
    # Allow any Vercel deployment (production + all preview URLs)
    if origin.endswith(".vercel.app"):
        return True
    # Allow any extra origins set via env (comma-separated)
    extra = os.getenv("ALLOWED_ORIGINS", "")
    if origin in [o.strip() for o in extra.split(",") if o.strip()]:
        return True
    return False


class DynamicCORSMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request: Request, call_next):
        origin = request.headers.get("origin", "")

        # Handle preflight
        if request.method == "OPTIONS" and is_allowed_origin(origin):
            response = Response(status_code=200)
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Credentials"] = "true"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS, PATCH"
            response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type, Accept"
            response.headers["Access-Control-Max-Age"] = "600"
            return response

        response = await call_next(request)

        if is_allowed_origin(origin):
            response.headers["Access-Control-Allow-Origin"] = origin
            response.headers["Access-Control-Allow-Credentials"] = "true"
            response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS, PATCH"
            response.headers["Access-Control-Allow-Headers"] = "Authorization, Content-Type, Accept"

        return response


app.add_middleware(DynamicCORSMiddleware)

app.include_router(auth.router)
app.include_router(employees.router)
app.include_router(reviews.router)
app.include_router(dashboard.router)


@app.get("/health")
def health():
    return {"status": "ok"}
