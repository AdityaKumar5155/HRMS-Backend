'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Payroll_Components extends Model {
    static associate(models) {
      this.belongsTo(models.Payrolls, {
        foreignKey: 'payroll_id',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    }
  }

  Payroll_Components.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      payroll_field: {
        type: DataTypes.STRING(100),
        allowNull: false,
      },
      payroll_value: {
        type: DataTypes.FLOAT,
        allowNull: false,
      }
    },
    {
      sequelize,
      timestamps: false,
      modelName: 'Payroll_Components',
      indexes: [
        {
          unique: true,
          fields: ['payroll_id', 'payroll_field'], // Unique constraint on (payroll_id, payroll_field)
        },
      ],
    }
  );

  return Payroll_Components;
};
