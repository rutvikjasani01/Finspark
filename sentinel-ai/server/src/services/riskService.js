import axios from 'axios';
import { Op } from 'sequelize';
import ActivityLog from '../models/ActivityLog.js';
import RiskScore from '../models/RiskScore.js';
import Alert from '../models/Alert.js';
import Case from '../models/Case.js';
import User from '../models/User.js';
import Honeytoken from '../models/Honeytoken.js';
import { createAuditLog } from './auditService.js';

const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';

const HONEYTOKEN_TEMPLATES = [
  { type: 'vip_customer',       title: 'VIP Customer List - CONFIDENTIAL',   content: 'Top 50 VIP customers with contact details and revenue data.' },
  { type: 'salary_record',      title: 'Executive Salary Records Q4',         content: 'Confidential executive compensation data.' },
  { type: 'fake_payroll',       title: 'Payroll Adjustment - URGENT',          content: 'Pending payroll adjustments requiring immediate review.' },
  { type: 'confidential_report',title: 'M&A Due Diligence Report',            content: 'Confidential merger and acquisition analysis.' },
];

function extractFeatures(activities, user) {
  const recent = activities.slice(-20);
  const last = recent[recent.length - 1] || {};
  const now = new Date(last.timestamp || Date.now());
  const loginHour = now.getHours();
  const downloads = recent.filter(a => a.action.includes('Download')).length;
  const payrollAccess = recent.filter(a => a.module === 'Payroll' || a.action.includes('Payroll')).length;
  const day = now.getDay();
  const weekendLogin = (day === 0 || day === 6) ? 1 : 0;
  const unknownDevice = recent.some(a => a.device && !a.device.includes('Corporate')) ? 1 : 0;
  const unknownIp = recent.some(a => a.ip && !a.ip.startsWith('192.168')) ? 1 : 0;

  return {
    login_hour: loginHour,
    downloads,
    payroll_access: payrollAccess > 0 ? 1 : 0,
    weekend_login: weekendLogin,
    unknown_device: unknownDevice,
    unknown_ip: unknownIp,
    employee_name: user.name,
  };
}

export async function calculateRisk(userId, io) {
  const user = await User.findByPk(userId);
  if (!user) return null;

  // raw: true returns plain JS objects (equivalent to Mongoose .lean())
  const activities = await ActivityLog.findAll({
    where: { userId },
    order: [['timestamp', 'DESC']],
    limit: 50,
    raw: true,
  });

  const features = extractFeatures(activities.reverse(), user);

  let prediction;
  try {
    const { data } = await axios.post(`${AI_URL}/predict`, features, { timeout: 5000 });
    prediction = data;
  } catch {
    // Fallback if AI service unavailable
    let score = 10;
    if (features.login_hour < 7 || features.login_hour > 20) score += 20;
    if (features.payroll_access) score += 25;
    if (features.downloads >= 3) score += 20;
    if (features.weekend_login) score += 15;
    prediction = {
      risk_score: Math.min(100, score),
      risk_level: score > 70 ? 'Critical' : score > 30 ? 'Medium' : 'Safe',
      explanation: `${user.name} activity analyzed (AI service offline - using rules).`,
      factors: [],
    };
  }

  const behaviorScore = Math.max(0, 100 - prediction.risk_score);

  await User.update(
    { riskScore: prediction.risk_score, behaviorScore },
    { where: { id: userId } }
  );

  await RiskScore.create({
    userId,
    score: prediction.risk_score,
    level: prediction.risk_level,
    explanation: prediction.explanation,
    factors: prediction.factors || [],
  });

  if (io) {
    io.emit('risk:update', {
      userId,
      employeeName: user.name,
      riskScore: prediction.risk_score,
      riskLevel: prediction.risk_level,
      explanation: prediction.explanation,
    });
  }

  // Create honeytoken if risk > 60
  if (prediction.risk_score > 60) {
    const existing = await Honeytoken.findOne({ where: { userId, triggered: false } });
    if (!existing) {
      const template = HONEYTOKEN_TEMPLATES[Math.floor(Math.random() * HONEYTOKEN_TEMPLATES.length)];
      const honeytoken = await Honeytoken.create({
        userId,
        employeeName: user.name,
        title: template.title,
        type: template.type,
        content: template.content,
        riskAtCreation: prediction.risk_score,
      });
      if (io) io.emit('honeytoken:created', honeytoken);
    }
  }

  // Create alert + case if risk > 70 (throttled: no duplicate in last 30 min)
  if (prediction.risk_score > 70) {
    const recentAlert = await Alert.findOne({
      where: {
        userId,
        status: 'open',
        createdAt: { [Op.gte]: new Date(Date.now() - 30 * 60 * 1000) },
      },
    });

    if (!recentAlert) {
      const alert = await Alert.create({
        userId,
        employeeName: user.name,
        title: `Insider Threat Detected - ${user.name}`,
        description: prediction.explanation,
        severity: 'critical',
        riskScore: prediction.risk_score,
        explanation: prediction.explanation,
        type: 'behavior_anomaly',
      });

      const caseDoc = await Case.create({
        alertId: alert.id,
        userId,
        employeeName: user.name,
        title: `Case: Anomalous Behavior - ${user.name}`,
        description: prediction.explanation,
        priority: 'critical',
      });

      await createAuditLog({
        action: 'ALERT_CREATED',
        actor: 'System',
        actorRole: 'system',
        target: user.name,
        details: prediction.explanation,
      });

      if (io) io.emit('alert:new', { alert, case: caseDoc });
    }
  }

  return prediction;
}

export async function triggerHoneytoken(honeytokenId, io) {
  const honeytoken = await Honeytoken.findByPk(honeytokenId);
  if (!honeytoken || honeytoken.triggered) return null;

  // Sequelize instance .update() instead of mutate + save()
  await honeytoken.update({ triggered: true, triggeredAt: new Date() });

  await User.update(
    { riskScore: 100, behaviorScore: 0 },
    { where: { id: honeytoken.userId } }
  );

  await RiskScore.create({
    userId: honeytoken.userId,
    score: 100,
    level: 'Critical',
    explanation: 'Honeytoken triggered - confirmed insider threat.',
    factors: ['honeytoken_triggered'],
  });

  const user = await User.findByPk(honeytoken.userId);

  const alert = await Alert.create({
    userId: honeytoken.userId,
    employeeName: honeytoken.employeeName,
    title: 'HONEYTOKEN TRIGGERED',
    description: `${honeytoken.employeeName} accessed decoy record: "${honeytoken.title}". Confirmed insider threat.`,
    severity: 'critical',
    riskScore: 100,
    explanation: 'Honeytoken Triggered - Employee accessed confidential decoy data.',
    type: 'honeytoken',
    status: 'open',
  });

  const caseDoc = await Case.create({
    alertId: alert.id,
    userId: honeytoken.userId,
    employeeName: honeytoken.employeeName,
    title: `CRITICAL: Honeytoken Triggered - ${honeytoken.employeeName}`,
    description: `Decoy record "${honeytoken.title}" was accessed.`,
    priority: 'critical',
  });

  await createAuditLog({
    action: 'HONEYTOKEN_TRIGGERED',
    actor: honeytoken.employeeName,
    actorRole: 'employee',
    target: honeytoken.title,
    details: 'Critical insider threat confirmed via honeytoken.',
  });

  if (io) {
    io.emit('alert:new', { alert, case: caseDoc, honeytokenTriggered: true });
    io.emit('risk:update', {
      userId: honeytoken.userId,
      employeeName: honeytoken.employeeName,
      riskScore: 100,
      riskLevel: 'Critical',
      explanation: 'Honeytoken Triggered',
    });
  }

  return { honeytoken, alert, case: caseDoc, user };
}
