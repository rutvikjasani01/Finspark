import User from './User.js';
import ActivityLog from './ActivityLog.js';
import Alert from './Alert.js';
import AuditLog from './AuditLog.js';
import Case from './Case.js';
import CaseNote from './CaseNote.js';
import RiskScore from './RiskScore.js';
import Honeytoken from './Honeytoken.js';

// ── User relationships ──────────────────────────────────────────────
User.hasMany(ActivityLog, { foreignKey: 'userId' });
ActivityLog.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Alert, { foreignKey: 'userId' });
Alert.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(RiskScore, { foreignKey: 'userId' });
RiskScore.belongsTo(User, { foreignKey: 'userId' });

User.hasMany(Honeytoken, { foreignKey: 'userId' });
Honeytoken.belongsTo(User, { foreignKey: 'userId' });

// ── Case relationships ──────────────────────────────────────────────
Alert.hasMany(Case, { foreignKey: 'alertId' });
Case.belongsTo(Alert, { foreignKey: 'alertId' });

// userId FK on Case (which employee is the subject)
User.hasMany(Case, { foreignKey: 'userId', as: 'subjectCases' });
Case.belongsTo(User, { foreignKey: 'userId', as: 'subject' });

// assignedTo FK on Case (which analyst is assigned)
User.hasMany(Case, { foreignKey: 'assignedTo', as: 'assignedCases' });
Case.belongsTo(User, { as: 'assignee', foreignKey: 'assignedTo' });

// ── CaseNote relationships ──────────────────────────────────────────
Case.hasMany(CaseNote, { foreignKey: 'caseId', as: 'notes' });
CaseNote.belongsTo(Case, { foreignKey: 'caseId' });

export { User, ActivityLog, Alert, AuditLog, Case, CaseNote, RiskScore, Honeytoken };
