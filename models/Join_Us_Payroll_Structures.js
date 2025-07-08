'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Join_Us_Payroll_Structures extends Model {
    static associate(models) {
      this.belongsTo(models.Join_Us_Requests, {
        foreignKey: 'join_us_request_id',
        as: 'join_us_request',
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      });
      this.hasMany(models.Join_Us_Payroll_Structure_Components, {
        foreignKey: 'payroll_id',
        as: 'components',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
    }
  }

  Join_Us_Payroll_Structures.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true
    },
    join_us_request_id: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false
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
    modelName: 'Join_Us_Payroll_Structures',
  });

  return Join_Us_Payroll_Structures;
};
