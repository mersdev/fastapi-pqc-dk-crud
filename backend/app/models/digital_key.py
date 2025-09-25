"""
SQLAlchemy models for digital key storage.
"""
import uuid
from datetime import datetime
from typing import Dict, Any
from sqlalchemy import Column, String, Text, DateTime, Integer, Boolean, JSON
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.sql import func
from app.db.database import Base


class DigitalKey(Base):
    """
    SQLAlchemy model for storing encrypted digital keys with PQC signatures.
    """
    __tablename__ = "digital_keys"

    # Primary key
    id = Column(
        UUID(as_uuid=True), 
        primary_key=True, 
        default=uuid.uuid4,
        index=True
    )
    
    # Basic key information
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text, nullable=True)
    key_type = Column(String(50), nullable=False, index=True)
    status = Column(String(20), nullable=False, default="active", index=True)
    
    # Encrypted key data and cryptographic information
    encrypted_key_data = Column(Text, nullable=False)  # Base64 encoded encrypted data
    encryption_algorithm = Column(String(50), nullable=False, default="AES-256-GCM")
    
    # Post-Quantum Cryptography signature data
    digital_signature = Column(Text, nullable=False)  # Base64 encoded Dilithium signature
    signature_algorithm = Column(String(50), nullable=False, default="ML-DSA-65")
    signature_public_key = Column(Text, nullable=False)  # Base64 encoded public key

    # Key exchange data (for Kyber)
    kyber_ciphertext = Column(Text, nullable=False)  # Base64 encoded Kyber ciphertext
    kyber_algorithm = Column(String(50), nullable=False, default="ML-KEM-768")

    # Salt for key derivation
    salt = Column(Text, nullable=False)  # Base64 encoded salt
    
    # Metadata and additional information
    key_metadata = Column(JSON, nullable=True, default=dict)
    encrypted_size = Column(Integer, nullable=False)  # Size of encrypted data in bytes
    
    # Timestamps
    created_at = Column(DateTime(timezone=True), server_default=func.now(), nullable=False)
    updated_at = Column(DateTime(timezone=True), server_default=func.now(), onupdate=func.now(), nullable=False)
    expires_at = Column(DateTime(timezone=True), nullable=True, index=True)
    
    # Verification flags
    signature_verified = Column(Boolean, nullable=False, default=True)
    
    def __repr__(self):
        return f"<DigitalKey(id={self.id}, name='{self.name}', type='{self.key_type}', status='{self.status}')>"
    
    def to_dict(self) -> Dict[str, Any]:
        """Convert model to dictionary for API responses."""
        return {
            "id": str(self.id),
            "name": self.name,
            "description": self.description,
            "key_type": self.key_type,
            "status": self.status,
            "metadata": self.key_metadata or {},
            "encrypted_size": self.encrypted_size,
            "signature_verified": self.signature_verified,
            "created_at": self.created_at,
            "updated_at": self.updated_at,
            "expires_at": self.expires_at,
        }
    
    def is_expired(self) -> bool:
        """Check if the key has expired."""
        if self.expires_at is None:
            return False
        return datetime.utcnow() > self.expires_at
    
    def is_active(self) -> bool:
        """Check if the key is active and not expired."""
        return self.status == "active" and not self.is_expired()
