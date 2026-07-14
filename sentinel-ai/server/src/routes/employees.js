import express from 'express';
import User from '../models/User.js';
import ActivityLog from '../models/ActivityLog.js';
import RiskScore from '../models/RiskScore.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { calculateRisk } from '../services/riskService.js';

const router = express.Router();

router.get('/', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const employees = await User.findAll({
    where: { role: 'employee' },
    attributes: { exclude: ['password'] },
    order: [['riskScore', 'DESC']],
  });
  res.json(employees);
});

router.get('/:id', authMiddleware, async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    attributes: { exclude: ['password'] },
  });
  if (!user) return res.status(404).json({ error: 'Employee not found' });

  const activities = await ActivityLog.findAll({
    where: { userId: user.id },
    order: [['timestamp', 'DESC']],
    limit: 50,
  });

  const riskHistory = await RiskScore.findAll({
    where: { userId: user.id },
    order: [['timestamp', 'DESC']],
    limit: 30,
  });

  const loginHistory = activities.filter(a => a.action === 'Login').slice(0, 10);
  const attendance = activities.filter(a => ['Punch In', 'Punch Out'].includes(a.action)).slice(0, 10);
  const latestRisk = riskHistory[0];

  res.json({
    employee: user,
    activities,
    riskHistory,
    loginHistory,
    attendance,
    aiSummary: latestRisk?.explanation || 'No behavioral anomalies detected. Employee operating within normal parameters.',
  });
});

router.post('/activity', authMiddleware, async (req, res) => {
  const { action, module, ip, device } = req.body;
  const user = await User.findByPk(req.user.id);
  if (!user) return res.status(404).json({ error: 'User not found' });

  const log = await ActivityLog.create({
    userId: user.id,
    employeeName: user.name,
    action: action || 'Custom Action',
    module: module || 'System',
    ip: ip || '192.168.1.1',
    device: device || 'Corporate-Laptop',
  });

  const io = req.app.get('io');
  if (io) {
    io.emit('activity:new', {
      id: log.id,
      _id: log.id,
      userId: user.id,
      employeeName: user.name,
      action: log.action,
      module: log.module,
      ip: log.ip,
      device: log.device,
      timestamp: log.timestamp,
    });
  }

  const prediction = await calculateRisk(user.id, io);
  res.json({ activity: log, prediction });
});

export default router;
