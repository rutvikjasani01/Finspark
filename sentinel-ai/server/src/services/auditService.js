import crypto from 'crypto';
import AuditLog from '../models/AuditLog.js';

export async function createAuditLog({ action, actor, actorRole = '', target = '', details = '' }) {
  const timestamp = new Date();
  const data = `${action}|${actor}|${target}|${details}|${timestamp.toISOString()}`;
  // Hash computed here (previously a Mongoose pre-save hook — not available in Sequelize)
  const hash = crypto.createHash('sha256').update(data).digest('hex');

  const log = await AuditLog.create({
    action,
    actor,
    actorRole,
    target,
    details,
    hash,
    timestamp,
  });

  return log;
}
