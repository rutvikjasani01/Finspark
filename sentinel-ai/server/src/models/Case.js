import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

const Case = sequelize.define('Case', {
  _id: {
    type: DataTypes.VIRTUAL,
    get() { return this.id; },
  },
  alertId:        { type: DataTypes.INTEGER, allowNull: false },
  userId:         { type: DataTypes.INTEGER, allowNull: false },
  employeeName:   { type: DataTypes.STRING,  allowNull: false },
  title:          { type: DataTypes.STRING,  allowNull: false },
  description:    { type: DataTypes.TEXT,    defaultValue: '' },
  status:         { type: DataTypes.ENUM('open', 'closed'), defaultValue: 'open' },
  assignedTo:     { type: DataTypes.INTEGER, allowNull: true },
  assignedToName: { type: DataTypes.STRING,  defaultValue: '' },
  priority:       { type: DataTypes.ENUM('low', 'medium', 'high', 'critical'), defaultValue: 'high' },
  // notes[] replaced by CaseNote table (see models/index.js)
});

export default Case;
