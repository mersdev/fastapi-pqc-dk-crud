"""
Security utilities and middleware.
"""
import time
from typing import Dict, Any
from fastapi import Request, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse


class RateLimitMiddleware(BaseHTTPMiddleware):
    """Simple rate limiting middleware."""
    
    def __init__(self, app, calls: int = 100, period: int = 60):
        super().__init__(app)
        self.calls = calls
        self.period = period
        self.clients: Dict[str, Dict[str, Any]] = {}
    
    async def dispatch(self, request: Request, call_next):
        client_ip = request.client.host
        current_time = time.time()
        
        # Clean old entries
        if client_ip in self.clients:
            self.clients[client_ip]["calls"] = [
                call_time for call_time in self.clients[client_ip]["calls"]
                if current_time - call_time < self.period
            ]
        else:
            self.clients[client_ip] = {"calls": []}
        
        # Check rate limit
        if len(self.clients[client_ip]["calls"]) >= self.calls:
            return JSONResponse(
                status_code=429,
                content={
                    "error": "rate_limit_exceeded",
                    "message": f"Rate limit exceeded: {self.calls} calls per {self.period} seconds"
                }
            )
        
        # Add current call
        self.clients[client_ip]["calls"].append(current_time)
        
        response = await call_next(request)
        return response


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    """Add security headers to responses."""
    
    async def dispatch(self, request: Request, call_next):
        response = await call_next(request)
        
        # Add security headers
        response.headers["X-Content-Type-Options"] = "nosniff"
        response.headers["X-Frame-Options"] = "DENY"
        response.headers["X-XSS-Protection"] = "1; mode=block"
        response.headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains"
        response.headers["Referrer-Policy"] = "strict-origin-when-cross-origin"
        
        return response


def validate_uuid(uuid_string: str) -> bool:
    """Validate UUID format."""
    try:
        import uuid
        uuid.UUID(uuid_string)
        return True
    except ValueError:
        return False


def sanitize_input(input_string: str, max_length: int = 1000) -> str:
    """Basic input sanitization."""
    if not input_string:
        return ""
    
    # Remove null bytes and control characters
    sanitized = "".join(char for char in input_string if ord(char) >= 32 or char in ['\n', '\r', '\t'])
    
    # Truncate to max length
    return sanitized[:max_length]


class APIKeyAuth(HTTPBearer):
    """Simple API key authentication (for production use)."""
    
    def __init__(self, auto_error: bool = True):
        super().__init__(auto_error=auto_error)
    
    async def __call__(self, request: Request) -> HTTPAuthorizationCredentials:
        credentials = await super().__call__(request)
        
        if credentials:
            # In production, validate the API key here
            # For now, just check if it's present
            if not credentials.credentials:
                raise HTTPException(
                    status_code=401,
                    detail="Invalid authentication credentials"
                )
        
        return credentials
