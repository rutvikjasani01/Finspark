# SentinelAI XDR

**Tagline:** *Behavior Never Lies*

National-level cybersecurity hackathon MVP for AI-driven insider threat detection. Instead of asking *"Who logged in?"*, SentinelAI asks *"Is this employee behaving normally?"*

## Architecture

```
sentinel-ai/
├── client/          React + Vite + TypeScript + TailwindCSS
├── server/          Node.js + Express + MongoDB + Socket.io
├── ai-service/      Python FastAPI + Isolation Forest
└── docs/            Documentation
```

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.10+
- MongoDB running locally (or Docker)

### 1. Start MongoDB

```bash
docker compose up mongo -d
```

Or use a local MongoDB instance at `mongodb://localhost:27017/sentinelai`.

### 2. Install & Seed

```bash
# Server
cd server
npm install
cp .env.example .env
npm run seed

# AI Service
cd ../ai-service
pip install -r requirements.txt

# Client
cd ../client
npm install
```

### 3. Run All Services

Open **3 terminals**:

```bash
# Terminal 1 — AI Service (port 8000)
cd ai-service
python -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload

# Terminal 2 — Backend (port 5000)
cd server
npm run dev

# Terminal 3 — Frontend (port 5173)
cd client
npm run dev
```

Open **http://localhost:5173**

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@sentinelai.com | password123 |
| Security Analyst | analyst@sentinelai.com | password123 |
| Employee (Suspicious) | rahul.sharma@company.com | password123 |
| Employee (Normal) | priya.patel@company.com | password123 |

## Demo Flow

1. Login as **Analyst** → view SOC Dashboard with live KPIs
2. Watch **Live Monitoring** — activities generate every 4 seconds
3. Open **Rahul Sharma's profile** — see elevated risk score & AI explanation
4. **Threat Detection** shows critical alerts when risk > 70
5. Login as **Rahul** → open honeytoken decoy record
6. **Honeytoken Triggered** → risk jumps to 100, critical alert + case created
7. **Audit Logs** show SHA256-hashed tamper-evident trail

## Features

- JWT authentication with RBAC (Admin, Analyst, Employee)
- Real-time dashboard via Socket.io
- Isolation Forest anomaly detection with explainable AI
- Honeytoken decoy traps for insider threat confirmation
- Case management with notes and assignment
- SHA256 audit log integrity hashes
- 20 seeded employees with 30 days of activity history

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/login | Login |
| GET | /api/employees | List employees |
| GET | /api/employees/:id | Employee profile |
| POST | /api/employees/activity | Log activity |
| GET | /api/alerts | List alerts |
| GET | /api/cases | List cases |
| PATCH | /api/cases/:id | Update case |
| GET | /api/dashboard | Dashboard KPIs |
| GET | /api/audit | Audit logs |
| GET | /api/honeytokens | List honeytokens |
| POST | /api/honeytokens/:id/trigger | Trigger honeytoken |
| POST | /predict | AI risk prediction |

## Tech Stack

**Frontend:** React, Vite, TypeScript, TailwindCSS, ShadCN-style UI, Chart.js, Socket.io Client

**Backend:** Node.js, Express, MongoDB, Mongoose, JWT, Socket.io

**AI:** Python, FastAPI, Scikit-learn Isolation Forest, Pandas, NumPy

## Docker (Optional)

```bash
docker compose up --build
```

This starts MongoDB, AI service, backend, and frontend.

## License

Hackathon MVP — for demonstration purposes.
