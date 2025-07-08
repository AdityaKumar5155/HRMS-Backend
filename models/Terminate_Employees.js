'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Terminate_Employees extends Model {
    static associate(models) {
      this.belongsTo(models.Employees, { 
        foreignKey: 'employee_id',
        as: 'TerminatedEmployee',
        onDelete: 'CASCADE', 
        onUpdate: 'CASCADE' 
      });
      this.belongsTo(models.Employees, { 
        foreignKey: 'action_by',
        as: 'ActionTaker',
        onDelete: 'CASCADE', 
        onUpdate: 'CASCADE' 
      });
    }
  }

  Terminate_Employees.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    content: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    action_by: {
      type: DataTypes.STRING,
      allowNull: true
    },
    notice_period_ends_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    employee_left_at: {
      type: DataTypes.DATE,
      allowNull: true
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      get() {
        return UTCtoIST(this.getDataValue('createdAt'));
      }
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      get() {
        return UTCtoIST(this.getDataValue('updatedAt'));
      }
    }
  }, {
    sequelize,
    timestamps: true,
    modelName: 'Terminate_Employees',
  });

  return Terminate_Employees;
};
