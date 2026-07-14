import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { authMiddleware } from '../middleware/auth.js';
import { createAuditLog } from '../services/auditService.js';

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Invalid credentials' });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Invalid credentials' });

    await user.update({ lastLogin: new Date() });

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role, name: user.name },
      process.env.JWT_SECRET || 'sentinelai-xdr-jwt-secret-change-in-production',
      { expiresIn: '24h' }
    );

    await createAuditLog({
      action: 'LOGIN',
      actor: user.name,
      actorRole: user.role,
      target: user.email,
      details: 'User logged in successfully',
    });

    const io = req.app.get('io');
    if (io) {
      io.emit('activity:new', {
        employeeName: user.name,
        action: 'Login',
        module: 'Auth',
        timestamp: new Date(),
      });
    }

    res.json({
      token,
      user: {
        id: user.id,
        _id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        department: user.department,
        riskScore: user.riskScore,
        behaviorScore: user.behaviorScore,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/logout', authMiddleware, async (req, res) => {
  await createAuditLog({
    action: 'LOGOUT',
    actor: req.user.name,
    actorRole: req.user.role,
    details: 'User logged out',
  });
  res.json({ message: 'Logged out' });
});

router.get('/me', authMiddleware, async (req, res) => {
  const user = await User.findByPk(req.user.id, {
    attributes: { exclude: ['password'] },
  });
  res.json(user);
});

export default router;
