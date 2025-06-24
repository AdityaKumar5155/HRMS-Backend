'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Payroll_Components extends Model {
    static associate(models) {
      // Reference to the payroll structure this component belongs to
      this.belongsTo(models.Payrolls, {
        foreignKey: 'payroll_id',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      });

      // Reference to the component policy for metadata
      this.belongsTo(models.Payroll_Component_Policies, {
        foreignKey: 'component_policy_id',
        as: 'componentPolicy',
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
        allowNull: false,
        comment: 'Final value of the component (manual or computed)',
      },
      order: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: 'Ordering within the category',
      }
    },
    {
      sequelize,
      timestamps: false,
      modelName: 'Payroll_Components',
      indexes: [
        {
          unique: true,
          fields: ['payroll_id', 'component_policy_id'], // Unique constraint per payroll
        },
      ],
    }
  );

  return Payroll_Components;
};
