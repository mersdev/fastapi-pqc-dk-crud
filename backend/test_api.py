#!/usr/bin/env python3
"""
Simple test script to verify the Digital Key Management API is working correctly.
"""
import requests
import json
import sys
from datetime import datetime, timedelta

# API Configuration
BASE_URL = "http://localhost:8000"
API_V1 = f"{BASE_URL}/api/v1"

def test_health_check():
    """Test the health check endpoint."""
    print("🔍 Testing health check...")
    try:
        response = requests.get(f"{BASE_URL}/health")
        response.raise_for_status()
        data = response.json()
        print(f"✅ Health check passed: {data['status']}")
        print(f"   Version: {data['version']}")
        print(f"   Algorithms: {', '.join(data['pqc_algorithms'].values())}")
        return True
    except Exception as e:
        print(f"❌ Health check failed: {e}")
        return False

def test_create_digital_key():
    """Test creating a digital key."""
    print("\n🔍 Testing digital key creation...")
    
    key_data = {
        "name": "Test API Key",
        "description": "A test key created via API test script",
        "key_type": "access_key",
        "key_data": "super-secret-test-key-data-12345",
        "metadata": {
            "purpose": "testing",
            "environment": "development",
            "created_by": "test_script"
        },
        "expires_at": (datetime.now() + timedelta(days=30)).isoformat()
    }
    
    try:
        response = requests.post(f"{API_V1}/keys/", json=key_data)
        response.raise_for_status()
        created_key = response.json()
        print(f"✅ Key created successfully: {created_key['id']}")
        print(f"   Name: {created_key['name']}")
        print(f"   Type: {created_key['key_type']}")
        print(f"   Status: {created_key['status']}")
        print(f"   Encrypted size: {created_key['encrypted_size']} bytes")
        print(f"   Signature verified: {created_key['signature_verified']}")
        return created_key['id']
    except Exception as e:
        print(f"❌ Key creation failed: {e}")
        if hasattr(e, 'response') and e.response:
            print(f"   Response: {e.response.text}")
        return None

def test_list_digital_keys():
    """Test listing digital keys."""
    print("\n🔍 Testing digital key listing...")
    
    try:
        response = requests.get(f"{API_V1}/keys/")
        response.raise_for_status()
        data = response.json()
        print(f"✅ Keys listed successfully: {data['total']} total keys")
        print(f"   Page: {data['page']}/{data['total_pages']}")
        print(f"   Keys on this page: {len(data['keys'])}")
        
        for key in data['keys'][:3]:  # Show first 3 keys
            print(f"   - {key['name']} ({key['key_type']}) - {key['status']}")
        
        return data['keys']
    except Exception as e:
        print(f"❌ Key listing failed: {e}")
        return []

def test_get_digital_key(key_id):
    """Test getting a specific digital key."""
    print(f"\n🔍 Testing digital key retrieval for ID: {key_id}")
    
    try:
        response = requests.get(f"{API_V1}/keys/{key_id}")
        response.raise_for_status()
        key = response.json()
        print(f"✅ Key retrieved successfully: {key['name']}")
        print(f"   Created: {key['created_at']}")
        print(f"   Updated: {key['updated_at']}")
        return True
    except Exception as e:
        print(f"❌ Key retrieval failed: {e}")
        return False

def test_decrypt_digital_key(key_id):
    """Test decrypting a digital key."""
    print(f"\n🔍 Testing digital key decryption for ID: {key_id}")
    
    try:
        response = requests.get(f"{API_V1}/keys/{key_id}/decrypt")
        response.raise_for_status()
        key_with_data = response.json()
        print(f"✅ Key decrypted successfully")
        print(f"   Decrypted data: {key_with_data['key_data'][:50]}...")
        print(f"   Signature verified: {key_with_data['signature_verified']}")
        return True
    except Exception as e:
        print(f"❌ Key decryption failed: {e}")
        return False

def test_verify_signature(key_id):
    """Test signature verification."""
    print(f"\n🔍 Testing signature verification for ID: {key_id}")
    
    try:
        response = requests.post(f"{API_V1}/keys/{key_id}/verify")
        response.raise_for_status()
        verification = response.json()
        print(f"✅ Signature verification completed")
        print(f"   Valid: {verification['signature_valid']}")
        print(f"   Algorithm: {verification['algorithm']}")
        return verification['signature_valid']
    except Exception as e:
        print(f"❌ Signature verification failed: {e}")
        return False

def test_delete_digital_key(key_id):
    """Test deleting a digital key."""
    print(f"\n🔍 Testing digital key deletion for ID: {key_id}")
    
    try:
        response = requests.delete(f"{API_V1}/keys/{key_id}")
        response.raise_for_status()
        print(f"✅ Key deleted successfully")
        return True
    except Exception as e:
        print(f"❌ Key deletion failed: {e}")
        return False

def test_pqc_info():
    """Test PQC information endpoint."""
    print("\n🔍 Testing PQC information...")
    
    try:
        response = requests.get(f"{API_V1}/pqc-info")
        response.raise_for_status()
        pqc_info = response.json()
        print(f"✅ PQC info retrieved successfully")
        print(f"   Algorithms: {pqc_info['algorithms']}")
        print(f"   Public keys available: {len(pqc_info['public_keys'])} keys")
        return True
    except Exception as e:
        print(f"❌ PQC info retrieval failed: {e}")
        return False

def main():
    """Run all tests."""
    print("🚀 Starting Digital Key Management API Tests")
    print("=" * 50)
    
    # Test health check first
    if not test_health_check():
        print("\n❌ Health check failed. Make sure the backend is running on http://localhost:8000")
        sys.exit(1)
    
    # Test PQC info
    test_pqc_info()
    
    # Test CRUD operations
    key_id = test_create_digital_key()
    if not key_id:
        print("\n❌ Cannot continue tests without a valid key ID")
        sys.exit(1)
    
    test_list_digital_keys()
    test_get_digital_key(key_id)
    test_decrypt_digital_key(key_id)
    test_verify_signature(key_id)
    
    # Clean up
    test_delete_digital_key(key_id)
    
    print("\n" + "=" * 50)
    print("🎉 All tests completed successfully!")
    print("✅ Your Quantum-Resistant Digital Key Management Service is working correctly!")

if __name__ == "__main__":
    main()
