'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class OrganizationPolicies extends Model {
    static associate(models) {
    }
  }

  OrganizationPolicies.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true
    },
    payroll_cycle_date: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 7
    },
    payroll_verification_days: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 2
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
    modelName: 'OrganizationPolicies',
  });

  return OrganizationPolicies;
};
