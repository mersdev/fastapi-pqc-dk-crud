"""
Digital Key service for CRUD operations with PQC encryption.
"""
import uuid
from datetime import datetime
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session
from sqlalchemy import and_, or_
from app.models.digital_key import DigitalKey
from app.schemas.digital_key import DigitalKeyCreate, DigitalKeyUpdate, KeyStatus
from app.services.pqc_service import PQCService


class DigitalKeyService:
    """Service for managing digital keys with Post-Quantum Cryptography."""
    
    def __init__(self):
        self.pqc_service = PQCService()
    
    def create_digital_key(self, db: Session, key_data: DigitalKeyCreate) -> DigitalKey:
        """
        Create a new digital key with PQC encryption.
        
        Args:
            db: Database session
            key_data: Digital key creation data
            
        Returns:
            Created DigitalKey instance
        """
        # Encrypt the key data using PQC
        encrypted_data = self.pqc_service.encrypt_key_data(key_data.key_data)
        
        # Create database record
        db_key = DigitalKey(
            id=uuid.uuid4(),
            name=key_data.name,
            description=key_data.description,
            key_type=key_data.key_type.value,
            status=KeyStatus.ACTIVE.value,
            encrypted_key_data=encrypted_data["encrypted_key_data"],
            encryption_algorithm=encrypted_data["encryption_algorithm"],
            digital_signature=encrypted_data["digital_signature"],
            signature_algorithm=encrypted_data["signature_algorithm"],
            signature_public_key=encrypted_data["signature_public_key"],
            kyber_ciphertext=encrypted_data["kyber_ciphertext"],
            kyber_algorithm=encrypted_data["kyber_algorithm"],
            salt=encrypted_data["salt"],
            key_metadata=key_data.metadata or {},
            encrypted_size=len(encrypted_data["encrypted_key_data"]),
            expires_at=key_data.expires_at,
            signature_verified=True
        )
        
        db.add(db_key)
        db.commit()
        db.refresh(db_key)
        
        return db_key
    
    def get_digital_key(self, db: Session, key_id: str) -> Optional[DigitalKey]:
        """Get a digital key by ID."""
        try:
            key_uuid = uuid.UUID(key_id)
            return db.query(DigitalKey).filter(DigitalKey.id == key_uuid).first()
        except ValueError:
            return None
    
    def get_digital_keys(
        self, 
        db: Session, 
        skip: int = 0, 
        limit: int = 20,
        key_type: Optional[str] = None,
        status: Optional[str] = None,
        search: Optional[str] = None
    ) -> tuple[List[DigitalKey], int]:
        """
        Get paginated list of digital keys with optional filtering.
        
        Returns:
            Tuple of (keys_list, total_count)
        """
        query = db.query(DigitalKey)
        
        # Apply filters
        filters = []
        if key_type:
            filters.append(DigitalKey.key_type == key_type)
        if status:
            filters.append(DigitalKey.status == status)
        if search:
            search_filter = or_(
                DigitalKey.name.ilike(f"%{search}%"),
                DigitalKey.description.ilike(f"%{search}%")
            )
            filters.append(search_filter)
        
        if filters:
            query = query.filter(and_(*filters))
        
        # Get total count
        total = query.count()
        
        # Apply pagination and ordering
        keys = query.order_by(DigitalKey.created_at.desc()).offset(skip).limit(limit).all()
        
        return keys, total
    
    def update_digital_key(
        self, 
        db: Session, 
        key_id: str, 
        key_update: DigitalKeyUpdate
    ) -> Optional[DigitalKey]:
        """Update a digital key."""
        db_key = self.get_digital_key(db, key_id)
        if not db_key:
            return None
        
        # Update basic fields
        update_data = key_update.model_dump(exclude_unset=True)
        
        # Handle key data re-encryption if provided
        if "key_data" in update_data:
            new_key_data = update_data.pop("key_data")
            
            # Get current encrypted data for verification
            current_encrypted_data = {
                "encrypted_key_data": db_key.encrypted_key_data,
                "salt": "",  # We'll need to store salt separately in future versions
                "kyber_ciphertext": db_key.kyber_ciphertext,
                "digital_signature": db_key.digital_signature,
                "signature_public_key": db_key.signature_public_key
            }
            
            # Re-encrypt with new data
            try:
                new_encrypted_data = self.pqc_service.encrypt_key_data(new_key_data)
                
                # Update encrypted fields
                db_key.encrypted_key_data = new_encrypted_data["encrypted_key_data"]
                db_key.digital_signature = new_encrypted_data["digital_signature"]
                db_key.signature_public_key = new_encrypted_data["signature_public_key"]
                db_key.kyber_ciphertext = new_encrypted_data["kyber_ciphertext"]
                db_key.encrypted_size = len(new_encrypted_data["encrypted_key_data"])
                db_key.signature_verified = True
                
            except Exception as e:
                print(f"Re-encryption failed: {e}")
                return None
        
        # Update other fields
        for field, value in update_data.items():
            if hasattr(db_key, field):
                if field == "key_type" and hasattr(value, "value"):
                    setattr(db_key, field, value.value)
                elif field == "status" and hasattr(value, "value"):
                    setattr(db_key, field, value.value)
                else:
                    setattr(db_key, field, value)
        
        db.commit()
        db.refresh(db_key)
        
        return db_key
    
    def delete_digital_key(self, db: Session, key_id: str) -> bool:
        """Delete a digital key."""
        db_key = self.get_digital_key(db, key_id)
        if not db_key:
            return False
        
        db.delete(db_key)
        db.commit()
        return True
    
    def decrypt_key_data(self, db_key: DigitalKey) -> tuple[str, bool]:
        """
        Decrypt key data from database record.
        
        Returns:
            Tuple of (decrypted_data, signature_valid)
        """
        encrypted_data = {
            "encrypted_key_data": db_key.encrypted_key_data,
            "salt": db_key.salt,
            "kyber_ciphertext": db_key.kyber_ciphertext,
            "digital_signature": db_key.digital_signature,
            "signature_public_key": db_key.signature_public_key
        }
        
        return self.pqc_service.decrypt_key_data(encrypted_data)
    
    def verify_key_signature(self, db_key: DigitalKey) -> bool:
        """Verify the digital signature of a stored key."""
        _, signature_valid = self.decrypt_key_data(db_key)
        
        # Update verification status in database
        if db_key.signature_verified != signature_valid:
            db_key.signature_verified = signature_valid
            # Note: This would need a db.commit() in the calling function
        
        return signature_valid
    
    def get_pqc_info(self) -> Dict[str, Any]:
        """Get PQC algorithm information."""
        return {
            "algorithms": self.pqc_service.get_algorithm_info(),
            "public_keys": self.pqc_service.get_public_keys()
        }
