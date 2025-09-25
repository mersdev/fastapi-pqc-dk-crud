"""
FastAPI main application for Quantum-Resistant Digital Key Management Service.
"""
from datetime import datetime
from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
from sqlalchemy.orm import Session
from app.core.config import settings
from app.db.database import get_db, create_tables
from app.api.digital_keys import router as digital_keys_router
from app.services.digital_key_service import DigitalKeyService
from app.schemas.digital_key import HealthResponse
from app.core.security import RateLimitMiddleware, SecurityHeadersMiddleware
from app.core.exceptions import (
    DigitalKeyError,
    http_exception_handler,
    validation_exception_handler,
    digital_key_exception_handler,
    general_exception_handler
)

# Create FastAPI application
app = FastAPI(
    title=settings.PROJECT_NAME,
    description=settings.DESCRIPTION,
    version=settings.VERSION,
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url=f"{settings.API_V1_STR}/docs",
    redoc_url=f"{settings.API_V1_STR}/redoc",
)

# Add security middleware
app.add_middleware(SecurityHeadersMiddleware)
app.add_middleware(RateLimitMiddleware, calls=100, period=60)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Add exception handlers
app.add_exception_handler(StarletteHTTPException, http_exception_handler)
app.add_exception_handler(RequestValidationError, validation_exception_handler)
app.add_exception_handler(DigitalKeyError, digital_key_exception_handler)
app.add_exception_handler(Exception, general_exception_handler)

# Include routers
app.include_router(
    digital_keys_router,
    prefix=f"{settings.API_V1_STR}/keys",
    tags=["Digital Keys"]
)

# Initialize digital key service for health check
digital_key_service = DigitalKeyService()


@app.on_event("startup")
async def startup_event():
    """Initialize database tables on startup."""
    create_tables()


@app.get("/", response_model=HealthResponse)
async def root():
    """Root endpoint with service information."""
    pqc_info = digital_key_service.get_pqc_info()
    
    return HealthResponse(
        status="healthy",
        timestamp=datetime.utcnow(),
        version=settings.VERSION,
        pqc_algorithms=pqc_info["algorithms"]
    )


@app.get("/health", response_model=HealthResponse)
async def health_check(db: Session = Depends(get_db)):
    """Health check endpoint."""
    try:
        # Test database connection
        from sqlalchemy import text
        db.execute(text("SELECT 1"))

        # Get PQC information
        pqc_info = digital_key_service.get_pqc_info()

        return HealthResponse(
            status="healthy",
            timestamp=datetime.utcnow(),
            version=settings.VERSION,
            pqc_algorithms=pqc_info["algorithms"]
        )
    except Exception as e:
        return HealthResponse(
            status=f"unhealthy: {str(e)}",
            timestamp=datetime.utcnow(),
            version=settings.VERSION,
            pqc_algorithms={}
        )


@app.get(f"{settings.API_V1_STR}/pqc-info")
async def get_pqc_info():
    """Get Post-Quantum Cryptography algorithm information and public keys."""
    return digital_key_service.get_pqc_info()


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )
