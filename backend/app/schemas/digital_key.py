"""
Digital Key Pydantic schemas for API request/response validation.
"""
from datetime import datetime
from typing import Optional, Dict, Any
from pydantic import BaseModel, Field, ConfigDict
from enum import Enum


class KeyType(str, Enum):
    """Supported digital key types."""
    ACCESS_KEY = "access_key"
    ENCRYPTION_KEY = "encryption_key"
    SIGNING_KEY = "signing_key"
    AUTHENTICATION_KEY = "authentication_key"


class KeyStatus(str, Enum):
    """Digital key status."""
    ACTIVE = "active"
    INACTIVE = "inactive"
    REVOKED = "revoked"
    EXPIRED = "expired"


class DigitalKeyBase(BaseModel):
    """Base schema for digital key."""
    name: str = Field(..., min_length=1, max_length=255, description="Human-readable name for the key")
    description: Optional[str] = Field(None, max_length=1000, description="Optional description of the key")
    key_type: KeyType = Field(..., description="Type of the digital key")
    metadata: Optional[Dict[str, Any]] = Field(default_factory=dict, description="Additional metadata")
    expires_at: Optional[datetime] = Field(None, description="Optional expiration timestamp")


class DigitalKeyCreate(DigitalKeyBase):
    """Schema for creating a new digital key."""
    key_data: str = Field(..., min_length=1, description="The actual key data to be encrypted and stored")


class DigitalKeyUpdate(BaseModel):
    """Schema for updating an existing digital key."""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = Field(None, max_length=1000)
    key_type: Optional[KeyType] = None
    key_data: Optional[str] = Field(None, min_length=1, description="Updated key data")
    metadata: Optional[Dict[str, Any]] = None
    expires_at: Optional[datetime] = None
    status: Optional[KeyStatus] = None


class DigitalKeyResponse(DigitalKeyBase):
    """Schema for digital key response (without sensitive data)."""
    model_config = ConfigDict(from_attributes=True)
    
    id: str = Field(..., description="Unique identifier for the key")
    status: KeyStatus = Field(..., description="Current status of the key")
    created_at: datetime = Field(..., description="Timestamp when the key was created")
    updated_at: datetime = Field(..., description="Timestamp when the key was last updated")
    encrypted_size: int = Field(..., description="Size of encrypted key data in bytes")
    signature_verified: bool = Field(..., description="Whether the digital signature is valid")


class DigitalKeyWithData(DigitalKeyResponse):
    """Schema for digital key response including decrypted key data."""
    key_data: str = Field(..., description="The decrypted key data")


class DigitalKeyList(BaseModel):
    """Schema for paginated list of digital keys."""
    keys: list[DigitalKeyResponse] = Field(..., description="List of digital keys")
    total: int = Field(..., description="Total number of keys")
    page: int = Field(..., description="Current page number")
    page_size: int = Field(..., description="Number of items per page")
    total_pages: int = Field(..., description="Total number of pages")


class ErrorResponse(BaseModel):
    """Schema for error responses."""
    error: str = Field(..., description="Error type")
    message: str = Field(..., description="Human-readable error message")
    details: Optional[Dict[str, Any]] = Field(None, description="Additional error details")


class HealthResponse(BaseModel):
    """Schema for health check response."""
    status: str = Field(..., description="Service status")
    timestamp: datetime = Field(..., description="Current timestamp")
    version: str = Field(..., description="API version")
    pqc_algorithms: Dict[str, str] = Field(..., description="Available PQC algorithms")
