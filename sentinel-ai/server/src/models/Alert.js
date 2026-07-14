import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

const Alert = sequelize.define('Alert', {
  _id: {
    type: DataTypes.VIRTUAL,
    get() { return this.id; },
  },
  userId:       { type: DataTypes.INTEGER, allowNull: false },
  employeeName: { type: DataTypes.STRING,  allowNull: false },
  title:        { type: DataTypes.STRING,  allowNull: false },
  description:  { type: DataTypes.TEXT,    allowNull: false },
  severity:     { type: DataTypes.ENUM('low', 'medium', 'high', 'critical'), defaultValue: 'high' },
  riskScore:    { type: DataTypes.INTEGER, allowNull: false },
  explanation:  { type: DataTypes.TEXT,    defaultValue: '' },
  status:       { type: DataTypes.ENUM('open', 'acknowledged', 'resolved'), defaultValue: 'open' },
  type:         { type: DataTypes.STRING,  defaultValue: 'behavior_anomaly' },
});

export default Alert;
