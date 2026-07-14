import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

const RiskScore = sequelize.define('RiskScore', {
  _id: {
    type: DataTypes.VIRTUAL,
    get() { return this.id; },
  },
  userId:      { type: DataTypes.INTEGER, allowNull: false },
  score:       { type: DataTypes.INTEGER, allowNull: false },
  level:       { type: DataTypes.ENUM('Safe', 'Medium', 'Critical'), allowNull: false },
  explanation: { type: DataTypes.TEXT,    defaultValue: '' },
  factors:     { type: DataTypes.JSON,    defaultValue: [] },
  timestamp:   { type: DataTypes.DATE,    defaultValue: DataTypes.NOW },
}, {
  timestamps: false,
});

export default RiskScore;
