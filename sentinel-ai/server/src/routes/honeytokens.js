import express from 'express';
import Honeytoken from '../models/Honeytoken.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { triggerHoneytoken } from '../services/riskService.js';

const router = express.Router();

router.get('/', authMiddleware, async (req, res) => {
  const where = req.user.role === 'employee'
    ? { userId: req.user.id, triggered: false }
    : {};
  const tokens = await Honeytoken.findAll({
    where,
    order: [['createdAt', 'DESC']],
  });
  res.json(tokens);
});

router.post('/', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const token = await Honeytoken.create(req.body);
  res.status(201).json(token);
});

router.post('/:id/trigger', authMiddleware, async (req, res) => {
  const honeytoken = await Honeytoken.findByPk(req.params.id);
  if (!honeytoken) return res.status(404).json({ error: 'Honeytoken not found' });

  if (req.user.role === 'employee' && honeytoken.userId !== req.user.id) {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const io = req.app.get('io');
  const result = await triggerHoneytoken(req.params.id, io);
  res.json(result);
});

export default router;
