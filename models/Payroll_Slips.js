'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Payroll_Slips extends Model {
    static associate(models) {
      this.belongsTo(models.Employees, {
        foreignKey: 'employee_id',
        as: 'employee',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
      this.belongsTo(models.Employees, {
        foreignKey: 'generated_by',
        as: 'generated_by',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
      this.hasMany(models.Payroll_Slip_Components, {
        foreignKey: 'payroll_slip_id',
        as: 'components',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    }
  }

  Payroll_Slips.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      month: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      year: {
        type: DataTypes.INTEGER,
        allowNull: false
      },
      gross_salary: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0
      },
      net_salary: {
        type: DataTypes.FLOAT,
        allowNull: false,
        defaultValue: 0
      },
      ctc: {
        type: DataTypes.FLOAT,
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
    },
    {
      sequelize,
      timestamps: true,
      modelName: 'Payroll_Slips'
    }
  );

  return Payroll_Slips;
};
