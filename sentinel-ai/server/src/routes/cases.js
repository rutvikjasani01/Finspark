import express from 'express';
import Case from '../models/Case.js';
import CaseNote from '../models/CaseNote.js';
import User from '../models/User.js';
import { authMiddleware, requireRole } from '../middleware/auth.js';
import { createAuditLog } from '../services/auditService.js';

const router = express.Router();

// Helper: load a case with its notes and assigned analyst
function findCaseWithNotes(id) {
  return Case.findByPk(id, {
    include: [
      { model: CaseNote, as: 'notes', required: false },
      { model: User, as: 'assignee', attributes: ['id', 'name', 'email'], required: false },
    ],
  });
}

router.get('/', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const cases = await Case.findAll({
    order: [['createdAt', 'DESC']],
    include: [
      { model: CaseNote, as: 'notes', required: false },
      { model: User, as: 'assignee', attributes: ['id', 'name', 'email'], required: false },
    ],
  });
  res.json(cases);
});

router.post('/', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const caseDoc = await Case.create(req.body);
  res.status(201).json(caseDoc);
});

router.patch('/:id', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const updates = { ...req.body };

  if (updates.assignedTo) {
    const analyst = await User.findByPk(updates.assignedTo);
    if (analyst) updates.assignedToName = analyst.name;
  }

  await Case.update(updates, { where: { id: req.params.id } });
  const caseDoc = await findCaseWithNotes(req.params.id);

  if (updates.status === 'closed') {
    await createAuditLog({
      action: 'CASE_CLOSED',
      actor: req.user.name,
      actorRole: req.user.role,
      target: caseDoc.employeeName,
      details: `Case ${caseDoc.id} closed`,
    });
  }

  res.json(caseDoc);
});

router.post('/:id/notes', authMiddleware, requireRole('admin', 'analyst'), async (req, res) => {
  const caseDoc = await Case.findByPk(req.params.id);
  if (!caseDoc) return res.status(404).json({ error: 'Case not found' });

  await CaseNote.create({
    caseId: caseDoc.id,
    text: req.body.text,
    author: req.user.name,
  });

  const updated = await findCaseWithNotes(req.params.id);
  res.json(updated);
});

export default router;
