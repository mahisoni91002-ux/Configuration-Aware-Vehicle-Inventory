# Configuration-Aware Vehicle Inventory Management System

A full-stack, modular web application engineered to manage vehicle inventories with complex configuration awareness (trims, option packages, dependency/conflict rules, real-time pricing, and stock tracking).

Designed for college project presentations and easy local demonstration.

---

## Tech Stack Overview

- **Frontend**: React (Vite) + Tailwind CSS + Lucide Icons + Recharts
- **Backend**: Python 3.12 + FastAPI + Pydantic v2
- **Database**: SQLite with SQLAlchemy ORM (zero configuration required)
- **API Style**: RESTful JSON APIs with automatic interactive documentation (Swagger UI)
- **Authentication (Prototype)**: Simple Role-Based Access (Customer, Dealer/Sales, Admin)

---

## Project Structure

```text
Configuration-Aware-Vehicle-Inventory/
├── backend/
│   ├── app/
│   │   ├── core/
│   │   │   └── config.py        # Environment settings and CORS configuration
│   │   ├── db/
│   │   │   ├── base.py          # SQLAlchemy declarative base
│   │   │   └── session.py       # SQLite connection and session generator
│   │   └── main.py              # FastAPI application entrypoint & health check
│   ├── tests/
│   │   └── test_health.py       # API and health check unit tests
│   ├── requirements.txt         # Python dependencies
│   └── venv/                    # Isolated Python virtual environment
├── frontend/
│   ├── public/                  # Static assets
│   ├── src/
│   │   ├── App.jsx              # Main UI shell and service status monitor
│   │   ├── index.css            # Tailwind CSS styling directives
│   │   └── main.jsx             # React DOM entrypoint
│   ├── index.html               # Webpage HTML container
│   ├── package.json             # Frontend npm dependencies and scripts
│   ├── tailwind.config.js       # Tailwind design tokens and theming
│   ├── postcss.config.js        # PostCSS configuration
│   └── vite.config.js           # Vite dev server and /api proxy configuration
├── .gitignore                   # Ignored files (venv, node_modules, sqlite db, etc.)
├── pytest.ini                   # Pytest test runner configuration
└── README.md                    # Project setup and execution guide
```

---

## Prerequisites Installed

- **Python**: 3.12.4
- **Node.js**: v24.19.0 (LTS)
- **npm**: 11.17.0
- **Git**: 2.47.3

---

## How to Run the Application

To run the complete system, open two separate terminal windows (one for the backend and one for the frontend).

### 1. Running the Backend (FastAPI)

In your first terminal:

```powershell
# Navigate to the project root (if not already there)
cd c:\Users\Acer\Documents\Configuration-Aware-Vehicle-Inventory

# Activate the virtual environment
backend\venv\Scripts\Activate.ps1

# Start the development server with live reload
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

> **API Documentation**: Once running, access the interactive Swagger UI at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs) and the health check at [http://127.0.0.1:8000/api/health](http://127.0.0.1:8000/api/health).

---

### 2. Running the Frontend (React + Vite)

In your second terminal:

```powershell
# Navigate to the frontend directory
cd c:\Users\Acer\Documents\Configuration-Aware-Vehicle-Inventory\frontend

# Start the Vite development server
npm run dev
```

> **Web Application**: Open [http://localhost:5173](http://localhost:5173) in your browser. The frontend automatically proxies `/api` calls directly to the FastAPI server running on port 8000.

---

### 3. Running Backend Tests

In your terminal:

```powershell
cd c:\Users\Acer\Documents\Configuration-Aware-Vehicle-Inventory
backend\venv\Scripts\pytest
```

---

## Current Status: Phase 1 Complete (Environment & Scaffolding)

All core developer tools, runtimes, package dependencies, and scaffolding modules have been tested and verified:
- [x] Python virtual environment configured with FastAPI, SQLAlchemy, and Pytest.
- [x] Node.js LTS, Vite, React, and Tailwind CSS configured and compiled cleanly.
- [x] Initial API test suite passing (`3 passed`).
- [x] Version control (Git) initialized.
- [ ] *Phase 2: Vehicle Catalog Data Models & Configuration Constraint Rules (Awaiting Approval).*
