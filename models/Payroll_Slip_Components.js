'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Payroll_Slip_Components extends Model {
    static associate(models) {
      this.belongsTo(models.Payroll_Slips, {
        foreignKey: 'payroll_slip_id',
        as: 'payroll_slip',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
      this.belongsTo(models.Payroll_Component_Policies, {
        foreignKey: 'component_policy_id',
        as: 'component_policy',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });
    }
  }

  Payroll_Slip_Components.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      payroll_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      component_policy_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
      },
      payroll_value: {
        type: DataTypes.FLOAT,
        allowNull: false
      }
    },
    {
      sequelize,
      timestamps: false,
      modelName: 'Payroll_Slip_Components',
      indexes: [
        {
          unique: true,
          fields: ['payroll_slip_id', 'component_policy_id'], // Unique constraint per payroll slip
        },
      ],
    }
  );

  return Payroll_Slip_Components;
};
