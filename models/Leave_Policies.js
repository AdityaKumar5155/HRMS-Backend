'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Leave_Policies extends Model {
    static associate(models) {
      // Define associations
      this.hasMany(models.Leave_Balances, { 
        foreignKey: 'leave_policy_id', 
        onDelete: 'CASCADE', 
        onUpdate: 'CASCADE' 
      });
      this.hasMany(models.Leave_Applications, {
        foreignKey: 'leave_policy_id',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
    }
  }

  Leave_Policies.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
      unique : true
    },
    applicable_time_from_onboard: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 90 // 90 days by default
    },
    paid_leave_granted_per_month: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 1 // 1 day per month by default
    },
    is_paid_leave: {
      type: DataTypes.BOOLEAN,
      allowNull: false
    },
    is_special_leave: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    is_ondemand_leave: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false, 
      defaultValue: true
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
    modelName: 'Leave_Policies',
  });

  return Leave_Policies;
};
