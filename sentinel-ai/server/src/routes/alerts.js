import express from 'express';
import Alert from '../models/Alert.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const alerts = await Alert.findAll({
    order: [['createdAt', 'DESC']],
    limit: 100,
  });
  res.json(alerts);
});

router.post('/', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const alert = await Alert.create(req.body);
  const io = req.app.get('io');
  if (io) io.emit('alert:new', { alert });
  res.status(201).json(alert);
});

router.patch('/:id', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  await Alert.update(req.body, { where: { id: req.params.id } });
  const alert = await Alert.findByPk(req.params.id);
  res.json(alert);
});

export default router;
