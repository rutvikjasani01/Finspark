import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

const User = sequelize.define('User', {
  // Virtual _id field for backward-compatibility with frontend
  _id: {
    type: DataTypes.VIRTUAL,
    get() { return this.id; },
  },
  name:          { type: DataTypes.STRING,  allowNull: false },
  email:         { type: DataTypes.STRING,  allowNull: false, unique: true },
  password:      { type: DataTypes.STRING,  allowNull: false },
  role:          { type: DataTypes.ENUM('admin', 'analyst', 'employee'), allowNull: false },
  department:    { type: DataTypes.STRING,  defaultValue: 'General' },
  employeeId:    { type: DataTypes.STRING,  unique: true, allowNull: true },
  avatar:        { type: DataTypes.STRING,  defaultValue: '' },
  riskScore:     { type: DataTypes.INTEGER, defaultValue: 0 },
  behaviorScore: { type: DataTypes.INTEGER, defaultValue: 100 },
  isActive:      { type: DataTypes.BOOLEAN, defaultValue: true },
  lastLogin:     { type: DataTypes.DATE,    allowNull: true },
});

export default User;
