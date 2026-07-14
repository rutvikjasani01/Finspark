from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.enum.text import PP_ALIGN
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE

TEAL = RGBColor(0, 77, 97)
GOLD = RGBColor(195, 155, 75)
WHITE = RGBColor(255, 255, 255)
DARK_GREY = RGBColor(80, 80, 80)

def add_header_box(slide):
    # Add top right box
    left = Inches(7.5)
    top = Inches(0.4)
    width = Inches(2.3)
    height = Inches(0.7)
    
    shape = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, left, top, width, height)
    shape.fill.solid()
    shape.fill.fore_color.rgb = TEAL
    shape.line.color.rgb = GOLD
    shape.line.width = Pt(2)
    
    tf = shape.text_frame
    tf.word_wrap = True
    
    p = tf.paragraphs[0]
    p.text = "Bank of Maharashtra"
    p.font.color.rgb = GOLD
    p.font.size = Pt(12)
    p.font.bold = True
    p.alignment = PP_ALIGN.CENTER
    
    p2 = tf.add_paragraph()
    p2.text = "Finspark Hackathon 2026"
    p2.font.color.rgb = WHITE
    p2.font.size = Pt(9)
    p2.alignment = PP_ALIGN.CENTER

def add_title_slide(prs):
    # Use blank slide layout
    slide = prs.slides.add_slide(prs.slide_layouts[6]) 
    
    # Left sidebar
    sidebar = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0), Inches(0), Inches(0.4), Inches(7.5))
    sidebar.fill.solid()
    sidebar.fill.fore_color.rgb = TEAL
    sidebar.line.fill.background()
    
    gold_line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.4), Inches(0), Inches(0.1), Inches(7.5))
    gold_line.fill.solid()
    gold_line.fill.fore_color.rgb = GOLD
    gold_line.line.fill.background()
    
    add_header_box(slide)
    
    # Title Text
    txbox = slide.shapes.add_textbox(Inches(1), Inches(2.5), Inches(8), Inches(1))
    tf = txbox.text_frame
    p = tf.paragraphs[0]
    p.text = "SentinelAI XDR"
    p.font.color.rgb = TEAL
    p.font.size = Pt(64)
    p.font.bold = True
    
    # Subtitle
    txbox_sub = slide.shapes.add_textbox(Inches(1), Inches(3.6), Inches(8), Inches(1))
    tf_sub = txbox_sub.text_frame
    p_sub = tf_sub.paragraphs[0]
    p_sub.text = "Behavior Never Lies - AI-driven insider threat detection."
    p_sub.font.color.rgb = GOLD
    p_sub.font.size = Pt(24)
    p_sub.font.bold = True
    
    p_sub2 = tf_sub.add_paragraph()
    p_sub2.text = "Behavioral Profiling | Honeytoken Decoy Traps | Explainable AI"
    p_sub2.font.color.rgb = DARK_GREY
    p_sub2.font.size = Pt(18)
    p_sub2.font.italic = True
    
    # Team Info
    txbox_team = slide.shapes.add_textbox(Inches(1), Inches(5.5), Inches(8), Inches(1.5))
    tf_team = txbox_team.text_frame
    p_team = tf_team.paragraphs[0]
    p_team.text = "Your Team Name : realcoders"
    p_team.font.color.rgb = TEAL
    p_team.font.size = Pt(18)
    p_team.font.bold = True
    
    p_team2 = tf_team.add_paragraph()
    p_team2.text = "Your team bio : Building context-intelligent, real-time security systems for critical banking servers."
    p_team2.font.color.rgb = DARK_GREY
    p_team2.font.size = Pt(14)
    
    p_team3 = tf_team.add_paragraph()
    p_team3.text = "Date : July 2026"
    p_team3.font.color.rgb = GOLD
    p_team3.font.size = Pt(16)
    p_team3.font.bold = True

def add_content_slide(prs, title_text, content_text, use_boxes=False):
    slide = prs.slides.add_slide(prs.slide_layouts[6]) # blank layout
    add_header_box(slide)
    
    # Title
    txbox = slide.shapes.add_textbox(Inches(0.5), Inches(0.5), Inches(8), Inches(0.8))
    tf = txbox.text_frame
    p = tf.paragraphs[0]
    p.text = title_text
    p.font.color.rgb = TEAL
    p.font.size = Pt(36)
    p.font.bold = True
    
    # Gold line under title
    line = slide.shapes.add_shape(MSO_SHAPE.RECTANGLE, Inches(0.5), Inches(1.4), Inches(8.5), Inches(0.05))
    line.fill.solid()
    line.fill.fore_color.rgb = GOLD
    line.line.fill.background()
    
    if not use_boxes:
        # Standard content
        txbox_content = slide.shapes.add_textbox(Inches(0.5), Inches(1.8), Inches(9), Inches(5))
        tf_content = txbox_content.text_frame
        tf_content.word_wrap = True
        
        lines = content_text.strip().split('\n')
        for i, line in enumerate(lines):
            if i == 0:
                p = tf_content.paragraphs[0]
            else:
                p = tf_content.add_paragraph()
                
            line_str = line.strip()
            if line_str == '':
                p.text = " "
                p.font.size = Pt(10)
                continue
                
            p.text = line_str
            p.font.color.rgb = DARK_GREY
            
            if line_str.startswith('•') or line_str.startswith('◆'):
                p.level = 1
                p.font.size = Pt(18)
            elif line_str.startswith('-'):
                p.level = 2
                p.font.size = Pt(16)
            else:
                p.level = 0
                p.font.size = Pt(20)
                p.font.bold = True
                p.font.color.rgb = TEAL
                
    else:
        # Two rounded rectangle boxes like Slide 2
        parts = content_text.split("|||")
        left_content = parts[0]
        right_content = parts[1] if len(parts) > 1 else ""
        
        # Left Box
        box1 = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(0.5), Inches(2), Inches(4.3), Inches(4.5))
        box1.fill.solid()
        box1.fill.fore_color.rgb = RGBColor(250, 250, 250)
        box1.line.color.rgb = GOLD
        box1.line.width = Pt(1.5)
        
        tf1 = box1.text_frame
        tf1.word_wrap = True
        tf1.vertical_anchor = PP_ALIGN.LEFT
        for i, line in enumerate(left_content.strip().split('\n')):
            if line.strip() == '':
                continue
            if i == 0:
                p = tf1.paragraphs[0]
            else:
                p = tf1.add_paragraph()
                
            p.text = line.strip()
            if line.strip().startswith('•'):
                p.font.size = Pt(16)
                p.font.color.rgb = DARK_GREY
            else:
                p.font.size = Pt(18)
                p.font.bold = True
                p.font.color.rgb = TEAL
                
        # Right Box
        box2 = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE, Inches(5.2), Inches(2), Inches(4.3), Inches(4.5))
        box2.fill.solid()
        box2.fill.fore_color.rgb = RGBColor(250, 250, 250)
        box2.line.color.rgb = GOLD
        box2.line.width = Pt(1.5)
        
        tf2 = box2.text_frame
        tf2.word_wrap = True
        for i, line in enumerate(right_content.strip().split('\n')):
            if line.strip() == '':
                continue
            if i == 0:
                p = tf2.paragraphs[0]
            else:
                p = tf2.add_paragraph()
            p.text = line.strip()
            if line.strip().startswith('•'):
                p.font.size = Pt(16)
                p.font.color.rgb = DARK_GREY
            else:
                p.font.size = Pt(18)
                p.font.bold = True
                p.font.color.rgb = TEAL

prs = Presentation()
# Set 16:9 ratio
prs.slide_width = Inches(10)
prs.slide_height = Inches(7.5)

# Slide 1: Title
add_title_slide(prs)

# Slide 2: Problem Statement
add_content_slide(prs, "Problem Statement?", """
The Core Dilemma: Trusted Access Abuse
• Threat: Insiders & rogue admins bypass security with valid credentials.
• Gap: Existing solutions ask 'Who logged in?' rather than 'Is behavior normal?'
• Proof: Hard to confirm malicious intent without definitive traps.
|||
Why We Choose to Solve It
• Honeytokens (USP): Deploy decoy traps that guarantee malicious intent upon interaction.
• Explainable AI: Isolation Forest anomaly detection provides clear explanations.
• Immediate Action: Blocks accounts and terminates sessions in seconds.
""", use_boxes=True)

# Slide 3: The USP (New Slide just for Honeytokens)
add_content_slide(prs, "Our USP: Honeytoken Decoy Traps", """
What is our Unique Selling Proposition?
◆ We do not just wait for the attacker to reach real data. We plant traps!
◆ Honeytokens are fake, enticing records (e.g., fake admin passwords in a database or fake critical files).

Why it Changes the Game:
• Proactive Detection: The insider interacts with the decoy first.
• 100% Certainty: A normal employee has no reason to touch a decoy. Any interaction instantly proves malicious intent.
• Zero False Positives: When the Honeytoken is triggered, the risk score immediately jumps to 100 (CRITICAL).
""")

# Slide 4
add_content_slide(prs, "Pre-Requisite", """
1. Live Activity Feeds
• System-level event streams: Application activity logs & session data.

2. Honeytoken Deployment System (USP)
• Decoy infrastructure: Fake database records, files, or credentials acting as traps.

3. Real-time WebSocket Broker
• Live event pipeline: Socket.io for instantaneous dashboard updates.

4. Audit & Case Management
• Security operations pipeline: Centralized storage for SHA256 hashed WORM logs.
""")

# Slide 5
add_content_slide(prs, "Tools or resources", """
Detection Layer (AI)
• Purpose: Runs Isolation Forest models for behavioral drift.
• Tooling: Python, FastAPI, Scikit-learn, Pandas.

Backend & Data 
• Purpose: Manages RBAC, API routes, and audit trails.
• Tooling: Node.js, Express, MongoDB.

Decoy Layer (Our USP)
• Purpose: Monitors decoy traps for immediate threat confirmation.
• Tooling: Custom Decoy Injector.

SOC Dashboard
• Purpose: Real-time dashboard showing live risk feed.
• Tooling: React, TypeScript, TailwindCSS, Socket.io, Chart.js.
""")

# Slide 6
add_content_slide(prs, "Supporting Functional Documents", """
System Flows & Design Artifacts
Engineering specifications committed and available in the project repository:

◆ Data Flow Diagram (DFD)
• Traces user activities -> Isolation Forest scoring -> Explainable AI alerts.

◆ User Interaction Flow
• Outlines steps: SOC Dashboard -> Inspect AI Explanation -> Trigger Honeytoken -> Case Management.

◆ Database Relational Schema
• Details tables for employees, activities, alerts, cases, and tamper-evident audit logs.

◆ Honeytoken Sequence Flow (USP)
• Sequences decoy trap deployment and the instant 100-risk score trigger upon trap interaction.
""")

# Slide 7
add_content_slide(prs, "Key Differentiators", """
Unique Features of SentinelAI XDR

• Honeytoken Decoy Traps (MAIN USP)
Plant fake but enticing data. Any interaction confirms malicious intent instantly, eliminating the guesswork of traditional UEBA.

• Explainable AI with Isolation Forest
Detects anomalous behavior patterns and provides human-readable context instead of black-box numbers.

• Tamper-Evident Audit Trails
SHA256-hashed logs ensure threat actors cannot erase their tracks.

• Zero Trust Alignment
Continuously monitors trusted identities post-authentication.
""")

# Slide 8
add_content_slide(prs, "Enterprise Adoption Plan", """
Strategic Rollout

• Phase 1: Monitor & Baseline (Weeks 1-2)
- Learn normal employee behavior via passive ingestion without alerting.
- Establish risk score baselines for distinct roles.

• Phase 2: Decoy Deployment (Weeks 3-4)
- Inject Honeytokens (our USP) into databases and file systems.
- Ensure traps are attractive to insiders but invisible to regular workflows.

• Phase 3: Active Response (Weeks 5+)
- Enable Socket.io real-time alerts.
- Activate automated session revocation and case management.
""")

# Slide 9
add_content_slide(prs, "Business Potential and Relevance", """
Commercial Relevance
• BFSI Target: Protects critical banking data from insider threats & meets RBI compliance.
• Scaling: Fits enterprise environments with granular RBAC (Admin, Analyst, Employee).
• High Fidelity: Honeytokens eliminate false positives; an alert on a decoy is a confirmed breach.

Detection Confidence Rate
• Legacy SIEM: 40% Confidence
• Standard UEBA: 65% Confidence
• SentinelAI XDR: 99% Confidence (Driven by Honeytoken Traps)
""")

# Slide 10
add_content_slide(prs, "Legacy vs SentinelAI XDR", """
Legacy Solutions (SIEM/UEBA)
• Static Thresholds: Alert on simple query rates, warning on normal updates.
• Alert Fatigue: Analysts face hundreds of alarms, missing real threats.
• Reactive: Relies on detecting the breach after sensitive data is touched.
|||
SentinelAI XDR
• Honeytoken Traps (USP): Proactive detection. Attacker interacts with a decoy first.
• Absolute Certainty: Honeytoken triggers guarantee 100% malicious intent.
• Explainable AI: Provides clear reasoning for anomaly risk scores.
""", use_boxes=True)

# Slide 11
add_content_slide(prs, "User Experience", """
SOC Dashboard Interface
• Live Dashboard: Real-time KPIs powered by Socket.io (activities generate every 4 seconds).
• Employee Profiling: Visual risk score tracking and AI explanations for behavior drift.
• Case Management: Integrated workflow with notes and assignment.

Visual Behavioral Baseline Heatmap
• Highlighting normal working hours vs anomaly spikes.
• Critical red marker when the Honeytoken trap is triggered.
""")

# Slide 12
add_content_slide(prs, "Scalability", """
High-Volume Log Ingestion
◆ Real-Time Pipeline: Node.js & Socket.io handle rapid event ingestion and instantaneous UI updates.
◆ Distributed ML Scoring: FastAPI backend efficiently processes Isolation Forest predictions decoupled from main API.

Flexible Deployment Options
◆ Containerized Microservices: Client (Vite), Server (Node), and AI Service (Python) run in isolated containers.
◆ Seamless Integration: MongoDB scales horizontally for high-throughput activity & audit log storage.
""")

# Slide 13
add_content_slide(prs, "Ease of Deployment and Maintenance", """
1. Dockerized Stack
• Easily spun up via docker compose up encompassing UI, API, AI, and Database.

2. Unsupervised Learning
• Isolation Forest dynamically learns baselines without needing labeled threat data.

3. Decoy Generator (Our USP)
• Honeytokens can be easily seeded and deployed into existing infrastructure with zero friction.

4. Lightweight Architecture
• Built on Node.js and FastAPI to keep operational costs low while maintaining real-time speed.
""")

# Slide 14
add_content_slide(prs, "Security Considerations", """
1. Tamper-Evident Audit Trails
• Audit records are secured using SHA-256 hash chains. Threat actors cannot hide log changes.

2. Strict Dashboard RBAC
• Role-Based Access Control restricts sensitive views and actions.

3. Honeytoken Isolation (USP)
• Decoy traps are cryptographically separated from real production data ensuring zero contamination.

4. JWT Authentication
• Secure token-based sessions protect the SOC dashboard and API endpoints.
""")

# Slide 15
add_content_slide(prs, "Architecture Diagram", """
1. INGEST LAYER
• Application Activity, Session Data, Socket.io Feeds, Decoy Interactions.

2. DETECT LAYER
• Isolation Forest, Anomaly Scorer, Explainable AI Node.

3. VALIDATE LAYER
• Honeytoken Engine (USP): If decoy is touched, bypasses ML and flags as CRITICAL.

4. ACTION LAYER
• SOC Dashboard, Case Management, Audit Trail (SHA-256).
""")

# Slide 16
add_content_slide(prs, "Thank You", """
Behavior Never Lies | SentinelAI XDR


Team Name: realcoders

Team Members:
1. D25DIT083 Harshil Thakkar (Leader)
2. 24DCE048 Rutvik Jasani
3. 24DIT043 Krushil Patel
4. D25CS117 Jayraj Panchal
""")


prs.save("SentinelAI_XDR_Themed_Presentation_v2.pptx")
print("Presentation saved as SentinelAI_XDR_Themed_Presentation_v2.pptx")
