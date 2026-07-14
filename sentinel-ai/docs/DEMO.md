# Demo Script

## Setup (5 min)

1. Start MongoDB
2. Run `npm run seed` in server/
3. Start AI service, server, and client
4. Open http://localhost:5173

## Presentation Flow (10 min)

### Act 1: Normal Operations

1. Login as **analyst@sentinelai.com**
2. Show **Dashboard** — KPI cards, charts, live activity feed
3. Navigate to **Employees** — 20 monitored employees
4. Open **Live Monitoring** — real-time activity stream

### Act 2: Suspicious Behavior

5. Open **Rahul Sharma** profile
6. Point out:
   - Risk score: 82 (Critical)
   - AI Summary: off-hours login, payroll access, mass downloads
   - Risk history chart showing escalation
7. Show **Threat Detection** — existing critical alert
8. Show **Cases** — open investigation case

### Act 3: Honeytoken Trap

9. Logout → Login as **rahul.sharma@company.com**
10. Navigate to **Honeytokens**
11. Click **Open Record** on the decoy salary document
12. Confirm → **HONEYTOKEN TRIGGERED**

### Act 4: Response

13. Logout → Login as **analyst@sentinelai.com**
14. Show critical alert popup
15. Dashboard updates — Rahul risk = 100
16. New case created automatically
17. **Audit Logs** — SHA256 hash for honeytoken event

### Act 5: Leadership View

18. Login as **admin@sentinelai.com**
19. Show **Leadership Dashboard** — executive metrics

## Key Talking Points

- Traditional auth asks WHO logged in
- SentinelAI asks if behavior is NORMAL
- Isolation Forest detects anomalies without labeled attack data
- Explainable AI provides human-readable reasons
- Honeytokens confirm malicious intent with zero false positives on decoys
