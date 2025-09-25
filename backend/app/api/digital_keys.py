"""
FastAPI endpoints for digital key management.
"""
import math
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from app.db.database import get_db
from app.schemas.digital_key import (
    DigitalKeyCreate, 
    DigitalKeyUpdate, 
    DigitalKeyResponse, 
    DigitalKeyWithData,
    DigitalKeyList,
    ErrorResponse
)
from app.services.digital_key_service import DigitalKeyService
from app.core.config import settings

router = APIRouter()
digital_key_service = DigitalKeyService()


@router.post("/", response_model=DigitalKeyResponse, status_code=201)
async def create_digital_key(
    key_data: DigitalKeyCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new digital key with Post-Quantum Cryptography encryption.
    
    The key data will be encrypted using ML-KEM-768 (CRYSTALS-Kyber) for key exchange
    and signed with ML-DSA-65 (CRYSTALS-Dilithium) for integrity verification.
    """
    try:
        db_key = digital_key_service.create_digital_key(db, key_data)
        return DigitalKeyResponse.model_validate(db_key.to_dict())
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to create digital key: {str(e)}")


@router.get("/", response_model=DigitalKeyList)
async def list_digital_keys(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(settings.DEFAULT_PAGE_SIZE, ge=1, le=settings.MAX_PAGE_SIZE),
    key_type: Optional[str] = Query(None, description="Filter by key type"),
    status: Optional[str] = Query(None, description="Filter by status"),
    search: Optional[str] = Query(None, description="Search in name and description"),
    db: Session = Depends(get_db)
):
    """
    Get a paginated list of digital keys with optional filtering.
    
    Supports filtering by key type, status, and text search in name/description.
    """
    skip = (page - 1) * page_size
    
    keys, total = digital_key_service.get_digital_keys(
        db=db,
        skip=skip,
        limit=page_size,
        key_type=key_type,
        status=status,
        search=search
    )
    
    total_pages = math.ceil(total / page_size) if total > 0 else 1
    
    key_responses = [DigitalKeyResponse.model_validate(key.to_dict()) for key in keys]
    
    return DigitalKeyList(
        keys=key_responses,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/{key_id}", response_model=DigitalKeyResponse)
async def get_digital_key(
    key_id: str,
    db: Session = Depends(get_db)
):
    """
    Get a specific digital key by ID (without decrypted data).
    
    Returns metadata and encrypted information but not the actual key data.
    Use the /decrypt endpoint to get the decrypted key data.
    """
    db_key = digital_key_service.get_digital_key(db, key_id)
    if not db_key:
        raise HTTPException(status_code=404, detail="Digital key not found")
    
    return DigitalKeyResponse.model_validate(db_key.to_dict())


@router.get("/{key_id}/decrypt", response_model=DigitalKeyWithData)
async def decrypt_digital_key(
    key_id: str,
    db: Session = Depends(get_db)
):
    """
    Get a digital key with decrypted key data.
    
    This endpoint decrypts the key data and verifies the digital signature.
    Use with caution as it returns sensitive key material.
    """
    db_key = digital_key_service.get_digital_key(db, key_id)
    if not db_key:
        raise HTTPException(status_code=404, detail="Digital key not found")
    
    # Decrypt the key data
    decrypted_data, signature_valid = digital_key_service.decrypt_key_data(db_key)
    
    if not signature_valid:
        raise HTTPException(
            status_code=400, 
            detail="Digital signature verification failed - key data may be corrupted"
        )
    
    # Create response with decrypted data
    key_dict = db_key.to_dict()
    key_dict["key_data"] = decrypted_data
    
    return DigitalKeyWithData.model_validate(key_dict)


@router.put("/{key_id}", response_model=DigitalKeyResponse)
async def update_digital_key(
    key_id: str,
    key_update: DigitalKeyUpdate,
    db: Session = Depends(get_db)
):
    """
    Update a digital key.
    
    If key_data is provided, the key will be re-encrypted with new PQC signatures.
    Other fields can be updated without affecting the encryption.
    """
    db_key = digital_key_service.update_digital_key(db, key_id, key_update)
    if not db_key:
        raise HTTPException(status_code=404, detail="Digital key not found")
    
    return DigitalKeyResponse.model_validate(db_key.to_dict())


@router.delete("/{key_id}", status_code=204)
async def delete_digital_key(
    key_id: str,
    db: Session = Depends(get_db)
):
    """
    Delete a digital key permanently.
    
    This action cannot be undone. The key and all its encrypted data will be removed.
    """
    success = digital_key_service.delete_digital_key(db, key_id)
    if not success:
        raise HTTPException(status_code=404, detail="Digital key not found")


@router.post("/{key_id}/verify", response_model=dict)
async def verify_key_signature(
    key_id: str,
    db: Session = Depends(get_db)
):
    """
    Verify the digital signature of a stored key.
    
    Returns the verification status without decrypting the actual key data.
    """
    db_key = digital_key_service.get_digital_key(db, key_id)
    if not db_key:
        raise HTTPException(status_code=404, detail="Digital key not found")
    
    signature_valid = digital_key_service.verify_key_signature(db_key)
    
    return {
        "key_id": key_id,
        "signature_valid": signature_valid,
        "algorithm": db_key.signature_algorithm,
        "verified_at": db_key.updated_at
    }
