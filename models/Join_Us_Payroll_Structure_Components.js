'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Join_Us_Payroll_Structure_Components extends Model {
    static associate(models) {
      // Payroll Structure association
      this.belongsTo(models.Join_Us_Payroll_Structures, {
        foreignKey: 'payroll_id',
        as: 'payroll_structure',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });

      // Component Policy association
      this.belongsTo(models.Payroll_Component_Policies, {
        foreignKey: 'component_policy_id',
        as: 'component_policy',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
    }
  }

  Join_Us_Payroll_Structure_Components.init(
    {
      id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      payroll_value: {
        type: DataTypes.DECIMAL(10, 2),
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
    },
    {
      sequelize,
      modelName: 'Join_Us_Payroll_Structure_Components',
      timestamps: true
    }
  );

  return Join_Us_Payroll_Structure_Components;
};
