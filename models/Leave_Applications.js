'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Leave_Applications extends Model {
    static associate(models) {
      this.belongsTo(models.Employees, { 
        foreignKey: 'employee_id',
        as: 'Applicant',
        onDelete: 'CASCADE', 
        onUpdate: 'CASCADE' 
      });
      this.belongsTo(models.Leave_Policies, {
        foreignKey: 'leave_policy_id',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
      this.belongsTo(models.Employees, { 
        foreignKey: 'action_by',
        as: 'Approver',
        onDelete: 'CASCADE', 
        onUpdate: 'CASCADE' 
      });
    }
  }

  Leave_Applications.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    leave_days: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    is_paid_leave: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    start: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    end: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    supporting_document: {
      type: DataTypes.STRING,
      allowNull: true
    },
    reason: {
      type: DataTypes.STRING(500),
      allowNull: false
    },
    action_by: {
      type: DataTypes.STRING,
      allowNull: true
    },
    status: {
      type: DataTypes.ENUM('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'PENDING'
    },
    action_at: {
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
    modelName: 'Leave_Applications',
  });

  return Leave_Applications;
};
