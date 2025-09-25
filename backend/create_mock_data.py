#!/usr/bin/env python3
"""
Script to create mock digital keys in the database for testing purposes.
"""
import sys
import os
from datetime import datetime, timedelta
import uuid

# Add the current directory to Python path
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from sqlalchemy.orm import Session
from app.db.database import SessionLocal, engine
from app.models.digital_key import DigitalKey
from app.services.digital_key_service import DigitalKeyService
from app.schemas.digital_key import DigitalKeyCreate

def create_mock_keys():
    """Create mock digital keys in the database."""
    db = SessionLocal()
    service = DigitalKeyService()
    
    try:
        # Check if we already have keys
        existing_keys = db.query(DigitalKey).count()
        if existing_keys > 0:
            print(f"Database already has {existing_keys} keys. Skipping mock data creation.")
            return
        
        mock_keys = [
            {
                "name": "Production API Key",
                "description": "Main API key for production environment authentication",
                "key_type": "access_key",
                "key_data": "prod_api_key_2024_secure_quantum_resistant_data_12345",
                "metadata": {"environment": "production", "team": "backend", "created_by": "admin"},
                "expires_at": datetime.utcnow() + timedelta(days=365)
            },
            {
                "name": "Database Encryption Key",
                "description": "Primary encryption key for sensitive database fields",
                "key_type": "encryption_key", 
                "key_data": "db_encrypt_key_aes256_quantum_safe_implementation_67890",
                "metadata": {"purpose": "database", "algorithm": "AES-256", "rotation_schedule": "quarterly"},
                "expires_at": datetime.utcnow() + timedelta(days=90)
            },
            {
                "name": "Document Signing Certificate",
                "description": "Digital signature key for official document authentication",
                "key_type": "signing_key",
                "key_data": "doc_sign_cert_rsa4096_quantum_resistant_signature_54321",
                "metadata": {"document_type": "contracts", "authority": "internal", "compliance": "SOX"},
                "expires_at": datetime.utcnow() + timedelta(days=730)
            },
            {
                "name": "User Authentication Token",
                "description": "JWT signing key for user session management",
                "key_type": "authentication_key",
                "key_data": "jwt_auth_token_hs512_quantum_safe_user_sessions_98765",
                "metadata": {"scope": "user_auth", "issuer": "auth_service", "audience": "web_app"},
                "expires_at": datetime.utcnow() + timedelta(days=30)
            },
            {
                "name": "Development Test Key",
                "description": "Test key for development environment - safe to use for testing",
                "key_type": "access_key",
                "key_data": "dev_test_key_non_production_safe_for_testing_11111",
                "metadata": {"environment": "development", "team": "qa", "auto_generated": True},
                "expires_at": datetime.utcnow() + timedelta(days=7)
            },
            {
                "name": "Backup Encryption Master Key",
                "description": "Master key for encrypting system backups and archives",
                "key_type": "encryption_key",
                "key_data": "backup_master_key_aes256_gcm_quantum_resistant_archive_22222",
                "metadata": {"purpose": "backup", "retention": "7_years", "compliance": "GDPR"},
                "expires_at": datetime.utcnow() + timedelta(days=1825)  # 5 years
            }
        ]
        
        print("Creating mock digital keys...")
        
        for i, key_data in enumerate(mock_keys, 1):
            try:
                # Create DigitalKeyCreate object
                key_create = DigitalKeyCreate(
                    name=key_data["name"],
                    description=key_data["description"],
                    key_type=key_data["key_type"],
                    key_data=key_data["key_data"],
                    metadata=key_data["metadata"],
                    expires_at=key_data["expires_at"]
                )

                # Use the service to create the key (this will handle encryption and signing)
                created_key = service.create_digital_key(db=db, key_data=key_create)
                print(f"✅ Created key {i}: {created_key.name}")

            except Exception as e:
                print(f"❌ Failed to create key {i}: {str(e)}")
                continue
        
        print(f"\n🎉 Successfully created {len(mock_keys)} mock digital keys!")
        print("You can now see them in the frontend application.")
        
    except Exception as e:
        print(f"❌ Error creating mock data: {str(e)}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    print("🔑 Creating mock digital keys for testing...")
    create_mock_keys()
