import express from 'express';
import { Op } from 'sequelize';
import User from '../models/User.js';
import Alert from '../models/Alert.js';
import Case from '../models/Case.js';
import { authMiddleware } from '../middleware/auth.js';

const router = express.Router();

/**
 * GET /api/search?q=term
 * Returns up to 5 employees, 5 alerts, and 5 cases matching the query.
 * Minimum query length: 2 characters.
 */
router.get('/', authMiddleware, async (req, res) => {
  try {
    const q = String(req.query.q || '').trim();
    if (q.length < 2) {
      return res.json({ employees: [], alerts: [], cases: [] });
    }

    const like = { [Op.like]: `%${q}%` };

    const [employees, alerts, cases] = await Promise.all([
      User.findAll({
        where: {
          role: 'employee',
          [Op.or]: [
            { name:       like },
            { email:      like },
            { department: like },
            { employeeId: like },
          ],
        },
        attributes: { exclude: ['password'] },
        limit: 5,
      }),

      Alert.findAll({
        where: {
          [Op.or]: [
            { title:        like },
            { employeeName: like },
            { description:  like },
          ],
        },
        order: [['createdAt', 'DESC']],
        limit: 5,
      }),

      Case.findAll({
        where: {
          [Op.or]: [
            { title:        like },
            { employeeName: like },
            { description:  like },
          ],
        },
        order: [['createdAt', 'DESC']],
        limit: 5,
      }),
    ]);

    res.json({ employees, alerts, cases });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
