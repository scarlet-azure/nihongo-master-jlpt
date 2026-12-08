import time
from collections import defaultdict, deque

from fastapi import Request
from fastapi.responses import JSONResponse
from starlette.middleware.base import BaseHTTPMiddleware

# Sliding-window rate limits: (path_prefix, max_requests, window_seconds)
RATE_RULES = [
    ("/api/v1/auth/login", 15, 60),
    ("/api/v1/auth/register", 10, 60),
    ("/api/v1/ai-sensei/", 20, 60),
]


class SecurityAndRateLimitMiddleware(BaseHTTPMiddleware):
    def __init__(self, app):
        super().__init__(app)
        self._buckets: dict[str, deque[float]] = defaultdict(deque)

    def _get_client_ip(self, request: Request) -> str:
        xff = request.headers.get("x-forwarded-for")
        if xff:
            return xff.split(",")[0].strip()
        xri = request.headers.get("x-real-ip")
        if xri:
            return xri.strip()
        return request.client.host if request.client else "unknown"

    async def dispatch(self, request: Request, call_next):
        path = request.url.path
        now = time.monotonic()

        for prefix, max_req, window in RATE_RULES:
            if path.startswith(prefix):
                ip = self._get_client_ip(request)
                key = f"{prefix}:{ip}"
                q = self._buckets[key]
                cutoff = now - window
                while q and q[0] < cutoff:
                    q.popleft()
                if len(q) >= max_req:
                    return JSONResponse(
                        status_code=429,
                        content={
                            "detail": "Terlalu banyak permintaan. Silakan tunggu 1 menit lalu coba lagi."
                        },
                        headers={"Retry-After": str(window)},
                    )
                q.append(now)
                break

        response = await call_next(request)
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        response.headers["Permissions-Policy"] = "camera=(), microphone=(self), geolocation=()"
        return response
