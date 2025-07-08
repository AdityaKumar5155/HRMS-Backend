'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Employee_Onboardings extends Model {
    static associate(models) {
      this.belongsTo(models.Join_Us_Requests, { foreignKey: 'join_us_request_id', as: 'request', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Employee_Onboardings.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    date_of_joining: {
        type: DataTypes.DATE,
        allowNull: false
    },
    probation_ends_at: {
        type: DataTypes.DATE,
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
    modelName: 'Employee_Onboardings',
  });

  return Employee_Onboardings;
};
