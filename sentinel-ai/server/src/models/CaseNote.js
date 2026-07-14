import { DataTypes } from 'sequelize';
import sequelize from '../db/sequelize.js';

// Replaces the embedded notes[] array in the old Case Mongoose model
const CaseNote = sequelize.define('CaseNote', {
  _id: {
    type: DataTypes.VIRTUAL,
    get() { return this.id; },
  },
  caseId:    { type: DataTypes.INTEGER, allowNull: false },
  text:      { type: DataTypes.TEXT,    allowNull: false },
  author:    { type: DataTypes.STRING,  allowNull: false },
  createdAt: { type: DataTypes.DATE,    defaultValue: DataTypes.NOW },
}, {
  timestamps: false,
});

export default CaseNote;
