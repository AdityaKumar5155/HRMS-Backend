'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Join_Us_Request_Events extends Model {
    static associate(models) {
      this.belongsTo(models.Join_Us_Requests, {
        foreignKey: 'join_us_request_id',
        as: 'join_us_request',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Employees, {
        foreignKey: 'action_by',
        as: 'action_taker',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Join_Us_Payroll_Structures, {
        foreignKey: 'payroll_id',
        as: 'payroll',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Join_Us_Request_Submissions, {
        foreignKey: 'submission_id',
        as: 'submission',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
    }
  }

  Join_Us_Request_Events.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.ENUM(
        'CREATED',
          'CANCELLED',
          'RECEIVED',
          'REVOKED',
          'PAYROLL GENERATED',
          'PAYROLL REVISED',
          'TRAINING STARTED',
          'TRAINING REVISED',
          'REATTEMPT REQUESTED',
          'ONBOARDED',
          'ONBOARDING REVISED',
          'JOINED'
      ),
      allowNull: false,
      defaultValue: 'CREATED'
    },
    description: {
      type: DataTypes.TEXT,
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
    modelName: 'Join_Us_Request_Events',
  });

  return Join_Us_Request_Events;
};
