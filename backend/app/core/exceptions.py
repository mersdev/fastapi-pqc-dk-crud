"""
Custom exceptions and error handlers.
"""
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from starlette.exceptions import HTTPException as StarletteHTTPException
import logging

logger = logging.getLogger(__name__)


class DigitalKeyError(Exception):
    """Base exception for digital key operations."""
    pass


class EncryptionError(DigitalKeyError):
    """Exception raised when encryption/decryption fails."""
    pass


class SignatureVerificationError(DigitalKeyError):
    """Exception raised when signature verification fails."""
    pass


class KeyNotFoundError(DigitalKeyError):
    """Exception raised when a digital key is not found."""
    pass


class InvalidKeyDataError(DigitalKeyError):
    """Exception raised when key data is invalid."""
    pass


async def http_exception_handler(request: Request, exc: StarletteHTTPException):
    """Handle HTTP exceptions."""
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "error": "http_error",
            "message": exc.detail,
            "status_code": exc.status_code
        }
    )


async def validation_exception_handler(request: Request, exc: RequestValidationError):
    """Handle validation errors."""
    logger.warning(f"Validation error: {exc.errors()}")
    
    return JSONResponse(
        status_code=422,
        content={
            "error": "validation_error",
            "message": "Invalid input data",
            "details": exc.errors()
        }
    )


async def digital_key_exception_handler(request: Request, exc: DigitalKeyError):
    """Handle digital key specific exceptions."""
    logger.error(f"Digital key error: {str(exc)}")
    
    status_code = 500
    error_type = "digital_key_error"
    
    if isinstance(exc, KeyNotFoundError):
        status_code = 404
        error_type = "key_not_found"
    elif isinstance(exc, InvalidKeyDataError):
        status_code = 400
        error_type = "invalid_key_data"
    elif isinstance(exc, SignatureVerificationError):
        status_code = 400
        error_type = "signature_verification_failed"
    elif isinstance(exc, EncryptionError):
        status_code = 500
        error_type = "encryption_error"
    
    return JSONResponse(
        status_code=status_code,
        content={
            "error": error_type,
            "message": str(exc)
        }
    )


async def general_exception_handler(request: Request, exc: Exception):
    """Handle general exceptions."""
    logger.error(f"Unhandled exception: {str(exc)}", exc_info=True)
    
    return JSONResponse(
        status_code=500,
        content={
            "error": "internal_server_error",
            "message": "An unexpected error occurred"
        }
    )
