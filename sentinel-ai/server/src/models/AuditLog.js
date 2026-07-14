import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

// Hash is now computed in auditService.js (not a pre-save hook)
const AuditLog = sequelize.define('AuditLog', {
  _id: {
    type: DataTypes.VIRTUAL,
    get() { return this.id; },
  },
  action:    { type: DataTypes.STRING,  allowNull: false },
  actor:     { type: DataTypes.STRING,  allowNull: false },
  actorRole: { type: DataTypes.STRING,  defaultValue: '' },
  target:    { type: DataTypes.STRING,  defaultValue: '' },
  details:   { type: DataTypes.TEXT,    defaultValue: '' },
  hash:      { type: DataTypes.STRING,  allowNull: false },
  timestamp: { type: DataTypes.DATE,    defaultValue: DataTypes.NOW },
}, {
  timestamps: false,
});

export default AuditLog;
