'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Payrolls extends Model {
    static associate(models) {
      this.hasOne(models.Employees, {
        foreignKey: 'employee_id',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    }
  }

  Payrolls.init(
    {
      payroll_id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false,
      },
      payroll_email: {
        type: DataTypes.STRING(150),
        allowNull: false,
        unique: true,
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
      modelName: 'Payrolls',
      indexes: [
        {
          unique: true,
          fields: ['payroll_id', 'payroll_email'], // Unique constraint on (payroll_id, payroll_field)
        },
      ],
    }
  );

  return Payrolls;
};
