# Quantum-Resistant Digital Key Management Service

A full-stack application for secure digital key management using Post-Quantum Cryptography (PQC).

## Overview

This project implements a secure Digital Key Management Service with CRUD functionalities, leveraging Post-Quantum Cryptography algorithms to ensure long-term security against quantum computer threats.

## Architecture

- **Backend**: FastAPI with Post-Quantum Cryptography (CRYSTALS-Kyber & CRYSTALS-Dilithium)
- **Frontend**: React TypeScript with Vite, shadcn/ui, and Tailwind CSS

## Features

- **Create Digital Key**: Securely generate and store encrypted digital keys
- **Read Digital Key**: Retrieve and decrypt digital keys with signature verification
- **Update Digital Key**: Modify existing keys with re-encryption and re-signing
- **Delete Digital Key**: Permanently remove digital keys from the system

## Security

- **Key Encryption**: CRYSTALS-Kyber for key exchange + AES-256 for data encryption
- **Digital Signatures**: CRYSTALS-Dilithium for integrity and authenticity verification

## Project Structure

```
├── backend/          # FastAPI backend with PQC encryption
├── frontend/         # React TypeScript frontend
├── prd.txt          # Product Requirements Document
└── README.md        # This file
```

## Quick Start with Taskfile (Recommended)

This project uses [Taskfile](https://taskfile.dev/) for easy orchestration. Install Task first:

```bash
# macOS
brew install go-task/tap/go-task

# Linux
sh -c "$(curl --location https://taskfile.dev/install.sh)" -- -d -b ~/.local/bin

# Or download from https://github.com/go-task/task/releases
```

### 1. Setup Everything
```bash
# Setup database, backend, and frontend
task setup
```

### 2. Start Development Servers
Run these commands in **separate terminal windows**:

```bash
# Terminal 1: Start PostgreSQL database
task db:start

# Terminal 2: Start backend API server
task backend:dev

# Terminal 3: Start frontend development server
task frontend:dev
```

### 3. Access the Application
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/api/v1/docs
- **Database**: PostgreSQL on localhost:5455

## Manual Setup (Alternative)

If you prefer manual setup without Taskfile:

### Prerequisites
- Python 3.11+
- Node.js 18+
- Podman (for database container)

### Database Setup
```bash
# Create PostgreSQL container
podman run -d --name fastapi-pqc-postgres \
  -p 5455:5432 \
  -e POSTGRES_DB=fastapi_pqc_dk \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=postgres123 \
  postgres:15-alpine
```

### Backend Setup
```bash
cd backend
python3.11 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r requirements.txt

# Copy environment file and configure if needed
cp .env.example .env

# Start the backend
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Available Tasks

View all available tasks:
```bash
task --list
```

### Database Tasks
```bash
task db:setup     # Create and start PostgreSQL container
task db:start     # Start existing container
task db:stop      # Stop container
task db:remove    # Remove container (WARNING: deletes data)
task db:logs      # Show container logs
task db:shell     # Connect to PostgreSQL shell
task db:mock-data # Create mock digital keys for testing
```

### Backend Tasks
```bash
task backend:setup    # Setup Python environment and dependencies
task backend:dev      # Start development server
task backend:test     # Run tests
```

### Frontend Tasks
```bash
task frontend:setup   # Install npm dependencies
task frontend:dev     # Start development server
task frontend:build   # Build for production
task frontend:preview # Preview production build
```

### Application Tasks
```bash
task setup       # Setup entire application
task start       # Start database and show instructions
task stop        # Stop all services
task health      # Check health of all services
task clean       # Clean up containers and build artifacts
task reset       # Reset entire application (WARNING: deletes data)
```

## Configuration

### Environment Variables

The backend uses environment variables for configuration. Copy `.env.example` to `.env` and modify as needed:

```bash
cd backend
cp .env.example .env
```

Key configuration options:
- `DATABASE_URL`: Database connection string
- `SECRET_KEY`: JWT secret key (change in production!)
- `BACKEND_CORS_ORIGINS`: Allowed CORS origins
- `DEBUG`: Enable debug mode

### Database Configuration

By default, the application uses PostgreSQL. To switch to SQLite for development:

1. Update `DATABASE_URL` in `.env`:
   ```
   DATABASE_URL=sqlite:///./digital_keys.db
   ```

2. Or set environment variable:
   ```bash
   export DATABASE_URL="sqlite:///./digital_keys.db"
   ```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```bash
   # Check if PostgreSQL container is running
   podman ps | grep fastapi-pqc-postgres

   # Start the database
   task db:start

   # Check logs
   task db:logs
   ```

2. **Backend Import Errors**
   ```bash
   # Ensure you're in the virtual environment
   cd backend
   source venv/bin/activate

   # Reinstall dependencies
   pip install -r requirements.txt
   ```

3. **Frontend Build Errors**
   ```bash
   # Clear cache and reinstall
   cd frontend
   rm -rf node_modules package-lock.json
   npm install
   ```

4. **Port Already in Use**
   ```bash
   # Check what's using the port
   lsof -i :5455  # Database
   lsof -i :8000  # Backend
   lsof -i :5173  # Frontend

   # Kill the process or change ports in configuration
   ```

### Development Tips

1. **API Testing**: Use the interactive API docs at http://localhost:8000/api/v1/docs

2. **Database Management**: Connect to PostgreSQL shell:
   ```bash
   task db:shell
   ```

3. **Logs**: Monitor application logs:
   ```bash
   task logs  # Database logs
   # Backend and frontend logs appear in their terminal windows
   ```

4. **Health Check**: Verify all services are running:
   ```bash
   task health
   ```

5. **Mock Data**: Create sample digital keys for testing:
   ```bash
   task db:mock-data
   ```

### Mock Data Features

The application includes several ways to work with test data:

1. **Automatic Mock Data**: Run `task db:mock-data` to create 6 sample digital keys with different types and metadata
2. **Quick Templates**: In the "Create New Key" form, click "Load Mock Data Templates" to access 4 predefined templates:
   - **API Gateway Key**: Access key for API authentication
   - **File Encryption Key**: AES-256 encryption key for files
   - **Contract Signing Key**: Digital signature key for legal documents
   - **Mobile App Auth**: JWT signing key for mobile authentication

These templates help you quickly test the application without manually entering data.

## Technology Stack

### Backend
- FastAPI
- Python 3.11
- CRYSTALS-Kyber (Post-Quantum Key Exchange)
- CRYSTALS-Dilithium (Post-Quantum Digital Signatures)
- PostgreSQL/SQLite
- SQLAlchemy ORM
- Pydantic

### Frontend
- React 19
- TypeScript
- Vite
- shadcn/ui
- Tailwind CSS
- Axios

### Infrastructure
- Podman (Container runtime)
- Task (Build automation)

## License

MIT License
