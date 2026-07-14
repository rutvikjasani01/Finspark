import express from 'express';
import RiskScore from '../models/RiskScore.js';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

router.get('/:userId', authMiddleware, async (req, res) => {
  const history = await RiskScore.findAll({
    where: { userId: req.params.userId },
    order: [['timestamp', 'DESC']],
    limit: 50,
  });
  const user = await User.findByPk(req.params.userId, {
    attributes: ['id', 'riskScore', 'behaviorScore', 'name'],
  });
  res.json({ user, history });
});

router.get('/', authMiddleware, async (req, res) => {
  const users = await User.findAll({
    where: { role: 'employee' },
    attributes: ['id', 'name', 'riskScore', 'behaviorScore', 'department'],
    order: [['riskScore', 'DESC']],
  });
  res.json(users);
});

export default router;
