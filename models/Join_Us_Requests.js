'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Join_Us_Requests extends Model {
    static associate(models) {
      this.belongsTo(models.Employees, {
        foreignKey: 'action_by',
        as: 'ActionTaker',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.hasMany(models.Join_Us_Request_Submissions, {
        foreignKey: 'join_us_request_id',
        as: 'Submissions',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
      this.hasMany(models.Employee_Trainings, {
        foreignKey: 'join_us_request_id',
        as: 'Trainings',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
      this.hasMany(models.Employee_Onboardings, {
        foreignKey: 'join_us_request_id',
        as: 'Onboardings',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.hasMany(models.Join_Us_Payroll_Structures, {
        foreignKey: 'join_us_request_id',
        as: 'Payroll_Structures',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Employees, {
        foreignKey: 'interviewer_id',
        as: 'Interviewer',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Employees,{
        foreignKey: 'approver_id',
        as: 'Approver',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
    }
  }

  Join_Us_Requests.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    first_name: {
        type: DataTypes.STRING,
        allowNull: false
    },
    last_name: {
        type: DataTypes.STRING,
        allowNull: true
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false
    },
    mobile: {
        type: DataTypes.STRING,
        allowNull: false
    },
    referral_type: {
      type: DataTypes.ENUM('EMPLOYEE', 'VENDOR'),
      allowNull: true
    },
    referrer: {
      type: DataTypes.STRING,
      allowNull: true
    },
    password: {
        type: DataTypes.STRING,
        allowNull: false
    },
    status: {
        type: DataTypes.ENUM('PENDING', 'CANCELLED', 'RECEIVED', 'REVOKED', 'PAYROLL GENERATED', 'PAYROLL REVISED', 'TRAINING STARTED', 'ONBOARDED', 'JOINED'),
        allowNull: false,
        defaultValue: 'PENDING'
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false
    },
    action_at: {
      type: DataTypes.DATE,
      allowNull: false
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
    modelName: 'Join_Us_Requests',
  });

  return Join_Us_Requests;
};
