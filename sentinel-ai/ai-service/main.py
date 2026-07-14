from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
import numpy as np
from sklearn.ensemble import IsolationForest

app = FastAPI(title="SentinelAI XDR - Behavior Engine", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Train a simple baseline model on normal behavior patterns
np.random.seed(42)
normal_samples = np.column_stack([
    np.random.normal(9, 1.5, 200),      # login_hour (9 AM typical)
    np.random.poisson(1, 200),           # downloads
    np.random.binomial(1, 0.1, 200),     # payroll_access
    np.random.binomial(1, 0.05, 200),    # weekend_login
    np.random.binomial(1, 0.05, 200),    # unknown_device
    np.random.binomial(1, 0.05, 200),    # unknown_ip
])

model = IsolationForest(contamination=0.1, random_state=42, n_estimators=100)
model.fit(normal_samples)


class ActivityFeatures(BaseModel):
    login_hour: float = Field(..., ge=0, le=23)
    downloads: int = Field(0, ge=0)
    payroll_access: int = Field(0, ge=0)
    weekend_login: int = Field(0, ge=0)
    unknown_device: int = Field(0, ge=0)
    unknown_ip: int = Field(0, ge=0)
    employee_name: str = "Employee"


class PredictResponse(BaseModel):
    risk_score: int
    risk_level: str
    explanation: str
    anomaly_score: float
    factors: list[str]


def build_explanation(features: ActivityFeatures, factors: list[str]) -> str:
    name = features.employee_name
    parts = []

    if features.login_hour < 7 or features.login_hour > 20:
        parts.append(f"{name} logged in outside working hours ({int(features.login_hour)}:00).")
    if features.payroll_access:
        parts.append("Accessed Payroll module.")
    if features.downloads >= 3:
        parts.append(f"Downloaded {features.downloads} employee records.")
    elif features.downloads >= 1:
        parts.append("Downloaded sensitive reports.")
    if features.weekend_login:
        parts.append("Activity detected on weekend.")
    if features.unknown_device:
        parts.append("Login from unknown device.")
    if features.unknown_ip:
        parts.append("Login from unknown IP address.")

    if not parts:
        parts.append("Behavior consistent with historical baseline.")

    if factors:
        parts.append("Behavior differs from previous history.")

    return " ".join(parts)


@app.get("/health")
def health():
    return {"status": "ok", "service": "behavior-engine"}


@app.post("/predict", response_model=PredictResponse)
def predict(features: ActivityFeatures):
    X = np.array([[
        features.login_hour,
        features.downloads,
        features.payroll_access,
        features.weekend_login,
        features.unknown_device,
        features.unknown_ip,
    ]])

    anomaly_score = float(-model.decision_function(X)[0])
    raw_score = anomaly_score * 50

    # Rule-based boosts for demo clarity
    rule_boost = 0
    factors = []

    if features.login_hour < 7 or features.login_hour > 20:
        rule_boost += 15
        factors.append("off_hours_login")
    if features.payroll_access:
        rule_boost += 20
        factors.append("payroll_access")
    if features.downloads >= 5:
        rule_boost += 25
        factors.append("mass_download")
    elif features.downloads >= 2:
        rule_boost += 10
        factors.append("elevated_downloads")
    if features.weekend_login:
        rule_boost += 15
        factors.append("weekend_activity")
    if features.unknown_device:
        rule_boost += 10
        factors.append("unknown_device")
    if features.unknown_ip:
        rule_boost += 10
        factors.append("unknown_ip")

    risk_score = int(min(100, max(0, raw_score + rule_boost)))

    if risk_score <= 30:
        risk_level = "Safe"
    elif risk_score <= 70:
        risk_level = "Medium"
    else:
        risk_level = "Critical"

    explanation = build_explanation(features, factors)

    return PredictResponse(
        risk_score=risk_score,
        risk_level=risk_level,
        explanation=explanation,
        anomaly_score=round(anomaly_score, 4),
        factors=factors,
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
