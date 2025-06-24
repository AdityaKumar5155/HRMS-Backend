'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Leave_Balances extends Model {
    static associate(models) {
      this.belongsTo(models.Employees, { 
        foreignKey: 'employee_id',
        onDelete: 'CASCADE', 
        onUpdate: 'CASCADE' 
      });
      this.belongsTo(models.Leave_Policies, { 
        foreignKey: 'leave_policy_id',
        onDelete: 'CASCADE', 
        onUpdate: 'CASCADE' 
      });
    }
  }

  Leave_Balances.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    available_leave: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
    },
    leaves_in_process: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0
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
    modelName: 'Leave_Balances',
    indexes: [
      {
        unique: true,
        fields: ['employee_id', 'leave_policy_id']
      }
    ]
  });

  return Leave_Balances;
};
