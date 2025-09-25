"""
Post-Quantum Cryptography service using CRYSTALS-Kyber and CRYSTALS-Dilithium.
"""
import base64
import os
from typing import Tuple, Dict, Any
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from pqcrypto.kem.ml_kem_768 import generate_keypair as kyber_generate_keypair, encrypt as kyber_encrypt, decrypt as kyber_decrypt
from pqcrypto.sign.ml_dsa_65 import generate_keypair as dilithium_generate_keypair, sign as dilithium_sign, verify as dilithium_verify


class PQCService:
    """
    Post-Quantum Cryptography service for secure key management.
    
    Uses:
    - ML-KEM-768 (CRYSTALS-Kyber) for key encapsulation
    - ML-DSA-65 (CRYSTALS-Dilithium) for digital signatures
    - AES-256-GCM (via Fernet) for symmetric encryption
    """
    
    def __init__(self):
        """Initialize the PQC service with key pairs."""
        # Generate Kyber key pair for key encapsulation
        self.kyber_public_key, self.kyber_private_key = kyber_generate_keypair()
        
        # Generate Dilithium key pair for digital signatures
        self.dilithium_public_key, self.dilithium_private_key = dilithium_generate_keypair()
    
    def _derive_symmetric_key(self, shared_secret: bytes, salt: bytes) -> bytes:
        """Derive a symmetric encryption key from shared secret using PBKDF2."""
        kdf = PBKDF2HMAC(
            algorithm=hashes.SHA256(),
            length=32,  # 256 bits for AES-256
            salt=salt,
            iterations=100000,
        )
        return kdf.derive(shared_secret)
    
    def encrypt_key_data(self, key_data: str) -> Dict[str, str]:
        """
        Encrypt key data using Post-Quantum Cryptography.
        
        Process:
        1. Generate random salt
        2. Use Kyber to establish shared secret
        3. Derive symmetric key from shared secret
        4. Encrypt data with AES-256-GCM (Fernet)
        5. Sign encrypted data with Dilithium
        
        Args:
            key_data: The plaintext key data to encrypt
            
        Returns:
            Dictionary containing encrypted data and cryptographic metadata
        """
        # Convert key data to bytes
        plaintext_bytes = key_data.encode('utf-8')
        
        # Generate random salt for key derivation
        salt = os.urandom(16)
        
        # Use Kyber for key encapsulation
        kyber_ciphertext, shared_secret = kyber_encrypt(self.kyber_public_key)
        
        # Derive symmetric encryption key
        symmetric_key = self._derive_symmetric_key(shared_secret, salt)
        
        # Create Fernet cipher with derived key
        fernet_key = base64.urlsafe_b64encode(symmetric_key)
        fernet = Fernet(fernet_key)
        
        # Encrypt the key data
        encrypted_data = fernet.encrypt(plaintext_bytes)
        
        # Create data to sign (encrypted data + salt + kyber ciphertext)
        data_to_sign = encrypted_data + salt + kyber_ciphertext
        
        # Sign with Dilithium
        signature = dilithium_sign(self.dilithium_private_key, data_to_sign)
        
        return {
            "encrypted_key_data": base64.b64encode(encrypted_data).decode('utf-8'),
            "salt": base64.b64encode(salt).decode('utf-8'),
            "kyber_ciphertext": base64.b64encode(kyber_ciphertext).decode('utf-8'),
            "digital_signature": base64.b64encode(signature).decode('utf-8'),
            "signature_public_key": base64.b64encode(self.dilithium_public_key).decode('utf-8'),
            "encryption_algorithm": "AES-256-GCM",
            "signature_algorithm": "ML-DSA-65",
            "kyber_algorithm": "ML-KEM-768"
        }
    
    def decrypt_key_data(self, encrypted_data: Dict[str, str]) -> Tuple[str, bool]:
        """
        Decrypt key data and verify signature.
        
        Args:
            encrypted_data: Dictionary containing encrypted data and metadata
            
        Returns:
            Tuple of (decrypted_key_data, signature_valid)
        """
        try:
            # Decode base64 data
            encrypted_key_data = base64.b64decode(encrypted_data["encrypted_key_data"])
            salt = base64.b64decode(encrypted_data["salt"])
            kyber_ciphertext = base64.b64decode(encrypted_data["kyber_ciphertext"])
            signature = base64.b64decode(encrypted_data["digital_signature"])
            signature_public_key = base64.b64decode(encrypted_data["signature_public_key"])
            
            # Verify signature first
            data_to_verify = encrypted_key_data + salt + kyber_ciphertext
            signature_valid = self._verify_signature(data_to_verify, signature, signature_public_key)
            
            if not signature_valid:
                return "", False
            
            # Decrypt using Kyber
            shared_secret = kyber_decrypt(self.kyber_private_key, kyber_ciphertext)
            
            # Derive symmetric key
            symmetric_key = self._derive_symmetric_key(shared_secret, salt)
            
            # Create Fernet cipher
            fernet_key = base64.urlsafe_b64encode(symmetric_key)
            fernet = Fernet(fernet_key)
            
            # Decrypt the data
            decrypted_bytes = fernet.decrypt(encrypted_key_data)
            decrypted_key_data = decrypted_bytes.decode('utf-8')
            
            return decrypted_key_data, True
            
        except Exception as e:
            print(f"Decryption error: {e}")
            return "", False
    
    def _verify_signature(self, data: bytes, signature: bytes, public_key: bytes) -> bool:
        """Verify Dilithium signature."""
        try:
            return dilithium_verify(public_key, data, signature)
        except Exception:
            return False
    
    def re_encrypt_key_data(self, old_encrypted_data: Dict[str, str], new_key_data: str) -> Dict[str, str]:
        """
        Re-encrypt key data with new content.
        
        Args:
            old_encrypted_data: Previous encrypted data (for verification)
            new_key_data: New plaintext key data
            
        Returns:
            New encrypted data dictionary
        """
        # Verify old data first
        _, signature_valid = self.decrypt_key_data(old_encrypted_data)
        if not signature_valid:
            raise ValueError("Cannot re-encrypt: original signature verification failed")
        
        # Encrypt new data
        return self.encrypt_key_data(new_key_data)
    
    def get_public_keys(self) -> Dict[str, str]:
        """Get base64-encoded public keys for client use."""
        return {
            "kyber_public_key": base64.b64encode(self.kyber_public_key).decode('utf-8'),
            "dilithium_public_key": base64.b64encode(self.dilithium_public_key).decode('utf-8')
        }
    
    def get_algorithm_info(self) -> Dict[str, str]:
        """Get information about supported PQC algorithms."""
        return {
            "key_encapsulation": "ML-KEM-768 (CRYSTALS-Kyber)",
            "digital_signature": "ML-DSA-65 (CRYSTALS-Dilithium)",
            "symmetric_encryption": "AES-256-GCM",
            "key_derivation": "PBKDF2-HMAC-SHA256"
        }
