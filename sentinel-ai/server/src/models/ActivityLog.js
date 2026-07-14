import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

const ActivityLog = sequelize.define('ActivityLog', {
  _id: {
    type: DataTypes.VIRTUAL,
    get() { return this.id; },
  },
  userId:       { type: DataTypes.INTEGER, allowNull: false },
  employeeName: { type: DataTypes.STRING,  allowNull: false },
  action:       { type: DataTypes.STRING,  allowNull: false },
  module:       { type: DataTypes.STRING,  defaultValue: 'System' },
  ip:           { type: DataTypes.STRING,  defaultValue: '192.168.1.1' },
  device:       { type: DataTypes.STRING,  defaultValue: 'Corporate-Laptop' },
  metadata:     { type: DataTypes.JSON,    defaultValue: {} },
  timestamp:    { type: DataTypes.DATE,    defaultValue: DataTypes.NOW },
}, {
  timestamps: false,
});

export default ActivityLog;
