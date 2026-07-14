import express from 'express';
import { Op } from 'sequelize';
import sequelize from '../db/sequelize.js';
import User from '../models/User.js';
import Alert from '../models/Alert.js';
import ActivityLog from '../models/ActivityLog.js';
import RiskScore from '../models/RiskScore.js';
import Case from '../models/Case.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [
    totalEmployees,
    activeEmployees,
    threatsToday,
    highRiskEmployees,
    recentAlerts,
    recentActivity,
    openCases,
    monthlyIncidents,
  ] = await Promise.all([
    User.count({ where: { role: 'employee' } }),
    User.count({ where: { role: 'employee', isActive: true } }),
    Alert.count({
      where: {
        createdAt: { [Op.gte]: today },
        severity: { [Op.in]: ['high', 'critical'] },
      },
    }),
    User.count({ where: { role: 'employee', riskScore: { [Op.gte]: 71 } } }),
    Alert.findAll({ order: [['createdAt', 'DESC']], limit: 8 }),
    ActivityLog.findAll({ order: [['timestamp', 'DESC']], limit: 15 }),
    Case.count({ where: { status: 'open' } }),
    Alert.count({ where: { createdAt: { [Op.gte]: thirtyDaysAgo } } }),
  ]);

  // Department risk — raw SQL GROUP BY
  const [departmentRisk] = await sequelize.query(`
    SELECT department AS \`_id\`, AVG(riskScore) AS avgRisk, COUNT(*) AS count
    FROM Users
    WHERE role = 'employee'
    GROUP BY department
    ORDER BY avgRisk DESC
  `);

  // 30-day risk trend — raw SQL GROUP BY date
  const [riskTrend] = await sequelize.query(`
    SELECT DATE_FORMAT(timestamp, '%Y-%m-%d') AS \`_id\`, AVG(score) AS avgScore
    FROM RiskScores
    WHERE timestamp >= :since
    GROUP BY DATE_FORMAT(timestamp, '%Y-%m-%d')
    ORDER BY \`_id\` ASC
    LIMIT 30
  `, { replacements: { since: thirtyDaysAgo } });

  // Average risk across all employees
  const [avgRows] = await sequelize.query(
    `SELECT AVG(riskScore) AS avgRisk FROM Users WHERE role = 'employee'`
  );
  const averageRisk = Math.round(avgRows[0]?.avgRisk || 0);

  res.json({
    kpis: {
      activeEmployees,
      activeSessions: Math.floor(activeEmployees * 0.6) + 3,
      threatsToday,
      highRiskEmployees,
      totalEmployees,
      openCases,
      monthlyIncidents,
      averageRisk,
    },
    recentAlerts,
    recentActivity,
    departmentRisk,
    riskTrend,
  });
});

router.get('/leadership', authMiddleware, requireRole('admin'), async (req, res) => {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const employees = await User.findAll({ where: { role: 'employee' } });
  const alerts = await Alert.findAll({
    where: { createdAt: { [Op.gte]: thirtyDaysAgo } },
  });

  const [departmentBreakdown] = await sequelize.query(`
    SELECT department AS \`_id\`, COUNT(*) AS count, AVG(riskScore) AS avgRisk
    FROM Users
    WHERE role = 'employee'
    GROUP BY department
  `);

  res.json({
    totalEmployees: employees.length,
    threatCount: alerts.length,
    highRiskEmployees: employees.filter(e => e.riskScore >= 71).length,
    monthlyIncidents: alerts.length,
    averageRisk: Math.round(employees.reduce((s, e) => s + e.riskScore, 0) / (employees.length || 1)),
    departmentBreakdown,
  });
});

export default router;
