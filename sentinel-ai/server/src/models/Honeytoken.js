import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

const Honeytoken = sequelize.define('Honeytoken', {
  _id: {
    type: DataTypes.VIRTUAL,
    get() { return this.id; },
  },
  userId:          { type: DataTypes.INTEGER, allowNull: false },
  employeeName:    { type: DataTypes.STRING,  allowNull: false },
  title:           { type: DataTypes.STRING,  allowNull: false },
  type:            { type: DataTypes.ENUM('vip_customer', 'salary_record', 'fake_payroll', 'confidential_report'), allowNull: false },
  content:         { type: DataTypes.TEXT,    defaultValue: '' },
  triggered:       { type: DataTypes.BOOLEAN, defaultValue: false },
  triggeredAt:     { type: DataTypes.DATE,    allowNull: true },
  riskAtCreation:  { type: DataTypes.INTEGER, defaultValue: 0 },
});

export default Honeytoken;
