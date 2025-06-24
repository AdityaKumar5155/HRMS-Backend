'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Payroll_Component_Policies extends Model {
    static associate(models) {
      Payroll_Component_Policies.belongsTo(models.Payroll_Component_Policies, {
        as: 'targetComponent',
        foreignKey: 'target_component_id',
      });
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
        allowNull: false
      },
      is_basic_salary: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      calculation_type: {
        type: DataTypes.ENUM('BASIC %', 'GROSS %', 'COMPONENT %', 'MANUAL'),
        allowNull: false,
        defaultValue: 'MANUAL',
      },
      percentage: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      cap_amount: {
        type: DataTypes.FLOAT,
        allowNull: true,
      },
      category: {
        type: DataTypes.ENUM('GROSS', 'EMPLOYEE DEDUCTIONS', 'EMPLOYER CONTRIBUTIONS'),
        allowNull: false,
        defaultValue: 'GROSS',
      },
      target_component_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: {
          model: 'Payroll_Component_Policies',
          key: 'id',
        },
        onDelete: 'SET NULL',
        onUpdate: 'CASCADE',
      },
      order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      createdAt: {
        type: DataTypes.DATE,
        allowNull: false,
        get() {
          return UTCtoIST(this.getDataValue('createdAt'));
        },
      },
      updatedAt: {
        type: DataTypes.DATE,
        allowNull: false,
        get() {
          return UTCtoIST(this.getDataValue('updatedAt'));
        },
      },
      is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
    },
    {
      sequelize,
      timestamps: true,
      modelName: 'Payroll_Component_Policies',
    }
  );

  return Payroll_Component_Policies;
};