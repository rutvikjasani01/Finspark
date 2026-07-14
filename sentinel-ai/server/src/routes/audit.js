import express from 'express';
import AuditLog from '../models/AuditLog.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const logs = await AuditLog.findAll({
    order: [['timestamp', 'DESC']],
    limit: 200,
  });
  res.json(logs);
});

export default router;
