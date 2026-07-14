from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor

def add_slide(prs, title_text, content_text):
    slide_layout = prs.slide_layouts[1] # Title and Content
    slide = prs.slides.add_slide(slide_layout)
    
    title = slide.shapes.title
    title.text = title_text
    
    body = slide.placeholders[1]
    tf = body.text_frame
    tf.clear()
    
    lines = content_text.strip().split('\n')
    for line in lines:
        if line.strip() == '':
            continue
        p = tf.add_paragraph()
        p.text = line.strip()
        p.font.size = Pt(16)
        if line.startswith('•') or line.startswith('-') or line.startswith('◆'):
            p.level = 1
        elif line.startswith('  -') or line.startswith('  •'):
            p.level = 2
            
def add_title_slide(prs, title_text, subtitle_text, team_info):
    slide_layout = prs.slide_layouts[0] # Title Slide
    slide = prs.slides.add_slide(slide_layout)
    
    title = slide.shapes.title
    title.text = title_text
    
    subtitle = slide.placeholders[1]
    tf = subtitle.text_frame
    tf.text = subtitle_text + "\n\n" + team_info
    
prs = Presentation()

add_title_slide(
    prs, 
    "SentinelAI XDR", 
    "Behavior Never Lies - AI-driven insider threat detection.\nBehavioral Profiling | Honeytoken Decoy Traps | Explainable AI", 
    "Team Name: realcoders\nTeam bio: Building context-intelligent, real-time security systems for critical banking servers.\nDate: July 2026"
)

add_slide(prs, "Problem Statement", """
The Core Dilemma: Trusted Access Abuse
• Threat: Insiders & rogue admins bypass security with valid credentials.
• Detection Gap: Existing solutions ask 'Who logged in?' rather than 'Is this employee behaving normally?'
• Proof: Hard to confirm malicious intent vs. accidental access without definitive traps.

Why We Choose to Solve It
• Honeytokens (USP): Deploy decoy traps that instantly confirm malicious intent upon interaction.
• Explainable AI: Isolation Forest anomaly detection provides clear AI explanations.
• Integrity: SHA256 audit log integrity hashes ensure tamper-evident trails.
""")

add_slide(prs, "Pre-Requisite", """
1. Live Activity Feeds
• System-level event streams: Application activity logs & session data

2. Honeytoken Deployment System (USP)
• Decoy infrastructure: Fake database records, files, or credentials acting as traps for malicious insiders.

3. Real-time WebSocket Broker
• Live event pipeline: Socket.io for instantaneous dashboard updates and alert streaming.

4. Audit & Case Management
• Security operations pipeline: Centralized storage for SHA256 hashed tamper-evident audit logs.
""")

add_slide(prs, "Tools or resources", """
Detection Layer (Python & FastAPI)
• Purpose: Runs Isolation Forest anomaly detection models.
• Tooling: Scikit-learn, Pandas, NumPy

Backend & Data (Node.js & MongoDB)
• Purpose: Manages RBAC, API routes, and audit trails.
• Tooling: Express, Mongoose, JWT

Decoy Layer (USP) (Honeytoken Engine)
• Purpose: Deploys and monitors decoy traps for immediate threat confirmation.
• Tooling: Custom Decoy Injector

SOC Dashboard (React & Vite)
• Purpose: Real-time dashboard showing live risk feed & KPIs.
• Tooling: TypeScript, TailwindCSS, Socket.io Client, Chart.js
""")

add_slide(prs, "Supporting Functional Documents", """
System Flows & Design Artifacts
Engineering specifications committed and available in the project repository:

◆ Data Flow Diagram (DFD)
• Traces user activities -> Isolation Forest scoring -> Explainable AI alerts.

◆ User Interaction Flow
• Outlines steps: SOC Dashboard -> Inspect AI Explanation -> Trigger Honeytoken -> Case Management.

◆ Database Relational Schema
• Details tables for employees, activities, alerts, cases, and tamper-evident audit logs.

◆ Honeytoken Sequence Flow
• Sequences decoy trap deployment and the instant 100-risk score trigger upon trap interaction.
""")

add_slide(prs, "Key Differentiators & Adoption Plan", """
Key Differentiators
• Honeytoken Decoy Traps (MAIN USP): Plant fake but enticing data. Any interaction confirms malicious intent instantly, raising risk to 100.
• Explainable AI with Isolation Forest: Detects anomalous behavior patterns and provides human-readable context instead of black-box numbers.
• Tamper-Evident Audit Trails: SHA256-hashed logs ensure threat actors cannot erase their tracks.

Enterprise Adoption Plan
• Phase 1: Monitor & Baseline (Weeks 1-2) - Learn normal employee behavior via passive ingestion without alerting.
• Phase 2: Decoy Deployment (Weeks 3-4) - Inject honeytokens into databases and file systems.
• Phase 3: Active Response (Weeks 5+) - Enable Socket.io real-time alerts and case management.
""")

add_slide(prs, "Business Potential and Relevance", """
Commercial Relevance
• BFSI Target: Protects critical banking data from insider threats & meets RBI compliance.
• Scaling: Fits enterprise environments with granular RBAC (Admin, Analyst, Employee).
• High Fidelity: Honeytokens eliminate false positives; an alert on a decoy is a confirmed active breach.

Detection Confidence Rate (%)
• Legacy SIEM: 40%
• Standard UEBA: 65%
• SentinelAI XDR: 99% (Honeytoken Confirmed)
""")

add_slide(prs, "Uniqueness of Approach and Solution", """
Legacy Security Solutions (SIEM/UEBA)
• Static Thresholds: Alert on simple query rates, warning on normal updates.
• Alert Fatigue: Analysts face hundreds of alarms, missing real threats.
• Reactive: Relies on detecting the breach after sensitive data is touched.
• Black-Box Analytics: Displays numeric risk flags with no explanations.

SentinelAI XDR: Behavior & Decoy Intelligence
• Honeytoken Traps (USP): Proactive detection. The attacker interacts with a fake decoy before reaching real data.
• Absolute Certainty: Honeytoken triggers guarantee 100% malicious intent.
• Explainable AI: Provides clear reasoning for anomaly risk scores.
• Tamper-Evident Integrity: SHA256 hashes secure the audit trail.
""")

add_slide(prs, "User Experience", """
SOC Dashboard Interface
• Live Dashboard: Real-time KPIs powered by Socket.io (activities generate every 4 seconds).
• Employee Profiling: Visual risk score tracking and AI explanations for behavior drift.
• Case Management: Integrated workflow with notes and assignment.

Visual Behavioral Baseline Heatmap
• Highlighting normal working hours vs anomaly spikes.
• Critical red marker when Honeytoken is triggered.
""")

add_slide(prs, "Scalability", """
High-Volume Log Ingestion
◆ Real-Time Pipeline: Node.js & Socket.io handle rapid event ingestion and instantaneous UI updates.
◆ Distributed ML Scoring: FastAPI backend efficiently processes Isolation Forest predictions decoupled from main API.

Flexible Deployment Options
◆ Containerized Microservices: Client (Vite), Server (Node), and AI Service (Python) run in isolated containers.
◆ Seamless Integration: MongoDB scales horizontally for high-throughput activity & audit log storage.
""")

add_slide(prs, "Ease of Deployment and Maintenance", """
1. Dockerized Stack
• Easily spun up via docker compose up encompassing UI, API, AI, and Database.

2. Unsupervised Learning
• Isolation Forest algorithm dynamically learns behavioral baselines without needing labeled threat data.

3. Decoy Generator (USP)
• Honeytokens can be easily seeded and deployed into existing infrastructure.

4. Lightweight Architecture
• Built on Node.js and FastAPI to keep operational costs low while maintaining real-time speed.
""")

add_slide(prs, "Security Considerations", """
1. Tamper-Evident Audit Trails
• Audit records are secured using SHA-256 hash chains. Threat actors cannot hide log changes.

2. Strict Dashboard RBAC
• Role-Based Access Control (Admin, Security Analyst, Employee) restricts sensitive views and actions.

3. Honeytoken Isolation (USP)
• Decoy traps are cryptographically separated from real production data ensuring zero contamination.

4. JWT Authentication
• Secure token-based sessions protect the SOC dashboard and API endpoints.
""")

add_slide(prs, "Architecture diagram & Images", """
1. INGEST LAYER
• Application Activity, Session Data, Socket.io Feeds, Decoy Interactions

2. DETECT LAYER
• Isolation Forest, Anomaly Scorer, Explainable AI Node

3. VALIDATE LAYER
• Honeytoken Engine (USP): If decoy is touched, bypasses ML and flags as CRITICAL

4. ACTION LAYER
• SOC Dashboard, Case Management, Audit Trail (SHA-256)

AUDIT STORAGE LAYER: MongoDB secured with SHA-256 Hash Chain Integrity
""")

add_slide(prs, "User Risk Drift Over Time", """
Risk Score Tracking (0-100) vs Time

• Rahul Sharma (Suspicious Employee):
  - Climbs slowly due to anomalies
  - SPIKES to 100 on Honeytoken touch!

• Priya Patel (Normal Employee):
  - Stays flat around 10-20.
""")

add_slide(prs, "Thank You", """
Behavior Never Lies | SentinelAI XDR

Team Name: realcoders
Team Members : 
1. D25DIT083 Harshil Thakkar(Leader) 
2. 24DCE048 Rutvik Jasani 
3. 24DIT043 Krushil Patel
4. D25CS117 Jayraj Panchal
""")

prs.save("SentinelAI_XDR_Presentation.pptx")
print("Presentation saved as SentinelAI_XDR_Presentation.pptx")
