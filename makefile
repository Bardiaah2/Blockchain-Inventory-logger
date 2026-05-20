.PHONY: help build clean install dev stop

help:
	@echo "Equipment Usage Logger - Available Commands"
	@echo ""
	@echo "  make install       - Install all dependencies (frontend + backend)"
	@echo "  make build         - Build backend (Rust) and frontend (npm)"
	@echo "  make dev           - Start both backend and frontend in development mode"
	@echo "  make clean         - Clean all build artifacts and dependencies"
	@echo "  make stop          - Stop running services"
	@echo ""
	@echo "Individual commands:"
	@echo "  make backend-build - Build backend only"
	@echo "  make backend-run   - Run backend only (requires build)"
	@echo "  make frontend-install - Install frontend dependencies only"
	@echo "  make frontend-build - Build frontend only"
	@echo "  make frontend-run  - Run frontend dev server only"
	@echo ""

install: frontend-install backend-build
	@echo "✓ All dependencies installed and backend built"

build: frontend-build backend-build
	@echo "✓ Frontend and backend built successfully"

dev: backend-run frontend-run
	@echo "✓ Services are running:"
	@echo "  Backend: http://127.0.0.1:8000"
	@echo "  Frontend: http://localhost:5173"

backend-build:
	@echo "Building backend..."
	cd backend && cargo build

backend-run:
	@echo "Starting backend..."
	cd backend && cargo run --bin api &

frontend-install:
	@echo "Installing frontend dependencies..."
	cd frontend && npm install

frontend-build: frontend-install
	@echo "Building frontend..."
	cd frontend && npm run build

frontend-run: frontend-install
	@echo "Starting frontend dev server..."
	cd frontend && npm run dev &

clean: stop
	@echo "Cleaning build artifacts..."
	cd backend && cargo clean
	cd frontend && rm -rf dist/ node_modules/ .env* && npm cache clean --force
	@echo "✓ Clean completed"

stop:
	@echo "Stopping services..."
	@pkill -f "cargo run --bin api" 2>/dev/null || true
	@pkill -f "npm run dev" 2>/dev/null || true
	@sleep 1
	@echo "✓ Services stopped"

.DEFAULT_GOAL := help
