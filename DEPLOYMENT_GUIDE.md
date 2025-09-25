# Quantum-Resistant Digital Key Management Service - Deployment Guide

## 🚀 Quick Start

### Prerequisites
- Python 3.11+
- Node.js 18+
- npm or yarn

### Backend Setup

1. **Navigate to backend directory:**
   ```bash
   cd backend
   ```

2. **Create and activate virtual environment:**
   ```bash
   python3.11 -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Start the FastAPI server:**
   ```bash
   uvicorn main:app --reload --host 0.0.0.0 --port 8000
   ```

5. **Test the backend:**
   ```bash
   python test_api.py
   ```

### Frontend Setup

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Access the application:**
   Open http://localhost:5173 in your browser

## 🔐 Security Features

### Post-Quantum Cryptography
- **ML-KEM-768 (CRYSTALS-Kyber)**: Key encapsulation mechanism
- **ML-DSA-65 (CRYSTALS-Dilithium)**: Digital signatures
- **AES-256-GCM**: Symmetric encryption
- **PBKDF2-HMAC-SHA256**: Key derivation

### Security Measures
- Rate limiting middleware
- Input validation and sanitization
- CORS protection
- Security headers
- Digital signature verification

## 📊 API Endpoints

### Health & Info
- `GET /health` - Health check
- `GET /api/v1/pqc-info` - PQC algorithm information

### Digital Key Management
- `POST /api/v1/keys/` - Create new digital key
- `GET /api/v1/keys/` - List digital keys (with pagination/filtering)
- `GET /api/v1/keys/{id}` - Get specific digital key
- `GET /api/v1/keys/{id}/decrypt` - Decrypt digital key data
- `PUT /api/v1/keys/{id}` - Update digital key
- `DELETE /api/v1/keys/{id}` - Delete digital key
- `POST /api/v1/keys/{id}/verify` - Verify digital signature

## 🧪 Testing

### Backend Tests
Run the comprehensive API test suite:
```bash
cd backend
python test_api.py
```

### Frontend Testing
The frontend includes:
- Real-time health monitoring
- Error handling and user feedback
- Responsive design with Tailwind CSS
- Modern UI components with shadcn/ui

## 🏗️ Architecture

### Backend (FastAPI)
```
backend/
├── app/
│   ├── api/           # API endpoints
│   ├── core/          # Configuration and security
│   ├── db/            # Database configuration
│   ├── models/        # SQLAlchemy models
│   ├── schemas/       # Pydantic schemas
│   └── services/      # Business logic
├── main.py            # FastAPI application
├── requirements.txt   # Python dependencies
└── test_api.py       # API tests
```

### Frontend (React + TypeScript)
```
frontend/
├── src/
│   ├── components/    # React components
│   ├── hooks/         # Custom React hooks
│   ├── lib/           # Utilities and API client
│   ├── types/         # TypeScript type definitions
│   └── App.tsx        # Main application
├── package.json       # Node.js dependencies
└── tailwind.config.js # Tailwind CSS configuration
```

## 🔧 Configuration

### Backend Environment Variables (.env)
```
ENVIRONMENT=development
DEBUG=true
DATABASE_URL=sqlite:///./digital_keys.db
SECRET_KEY=your-super-secret-key-change-in-production
API_V1_STR=/api/v1
PROJECT_NAME=Quantum-Resistant Digital Key Management Service
VERSION=1.0.0
BACKEND_CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### Frontend Environment Variables (.env)
```
VITE_API_BASE_URL=http://localhost:8000
```

## 📈 Production Deployment

### Backend Production Setup
1. Use PostgreSQL instead of SQLite
2. Set strong SECRET_KEY
3. Configure proper CORS origins
4. Use HTTPS
5. Set up proper logging
6. Use production WSGI server (gunicorn)

### Frontend Production Setup
1. Build for production: `npm run build`
2. Serve static files with nginx/Apache
3. Configure proper API base URL
4. Enable HTTPS

## 🎯 Features Implemented

✅ **Complete CRUD Operations**
- Create, Read, Update, Delete digital keys
- Post-Quantum Cryptography encryption
- Digital signature verification

✅ **Modern Frontend**
- React 18 with TypeScript
- Tailwind CSS styling
- shadcn/ui components
- Responsive design

✅ **Security**
- ML-KEM-768 key encapsulation
- ML-DSA-65 digital signatures
- AES-256-GCM encryption
- Input validation and sanitization

✅ **Developer Experience**
- Comprehensive API documentation
- Type-safe frontend
- Error handling
- Testing suite

## 🚀 Next Steps

1. **Enhanced Security**: Add authentication and authorization
2. **Key Management**: Implement key rotation and lifecycle management
3. **Monitoring**: Add logging and metrics
4. **Scalability**: Implement caching and database optimization
5. **Mobile**: Create mobile application
6. **Integration**: Add API integrations for external services

## 📞 Support

For issues or questions:
1. Check the test suite results
2. Verify all dependencies are installed
3. Ensure both backend and frontend are running
4. Check browser console for frontend errors
5. Check backend logs for API errors

The application is now ready for development and testing!
