'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Payroll_Component_Policies extends Model {
    static associate(models) {
    }
  }

  Payroll_Component_Policies.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: DataTypes.STRING(100),
        allowNull: false,
        unique: true,
      },
      type: {
        type: DataTypes.STRING(50),
        allowNull: false,
      },
      is_basic_salary: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false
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
    },
    {
      sequelize,
      timestamps: true,
      modelName: 'Payroll_Component_Policies',
    }
  );

  return Payroll_Component_Policies;
};
