# Architecture

## Overview

SentinelAI XDR is a monolithic MVP with three services:

```
┌─────────────┐     REST/WS      ┌─────────────┐     REST      ┌─────────────┐
│   Client    │ ◄──────────────► │   Server    │ ◄───────────► │ AI Service  │
│  React/Vite │    Socket.io     │   Express   │   /predict    │   FastAPI   │
└─────────────┘                  └──────┬──────┘               └─────────────┘
                                        │
                                        ▼
                                 ┌─────────────┐
                                 │   MongoDB   │
                                 └─────────────┘
```

## Data Flow

1. **Activity Simulator** generates fake employee events every 4 seconds
2. Events stored in `ActivityLogs` collection
3. Server calls AI service `/predict` with behavioral features
4. AI returns risk score (0-100) and explanation
5. If risk > 60 → deploy honeytoken
6. If risk > 70 → create alert + case
7. Socket.io pushes updates to connected dashboards

## MongoDB Collections

| Collection | Purpose |
|------------|---------|
| Users | Auth, roles, risk scores |
| ActivityLogs | Employee actions |
| RiskScores | Historical risk timeline |
| Alerts | Threat notifications |
| Cases | Investigation workflow |
| AuditLogs | SHA256-hashed audit trail |
| Honeytokens | Decoy data traps |

## AI Features

| Feature | Description |
|---------|-------------|
| login_hour | Hour of activity (0-23) |
| downloads | Count of download actions |
| payroll_access | Access to payroll module |
| weekend_login | Activity on Sat/Sun |
| unknown_device | Non-corporate device |
| unknown_ip | External IP address |

## Risk Levels

| Score | Level |
|-------|-------|
| 0-30 | Safe |
| 31-70 | Medium |
| 71-100 | Critical |

## RBAC

| Role | Access |
|------|--------|
| admin | Full access + leadership dashboard |
| analyst | SOC dashboard, monitoring, cases |
| employee | Honeytokens page only |
