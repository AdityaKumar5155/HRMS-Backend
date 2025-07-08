'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Branches extends Model {
    static associate(models) {
      this.hasMany(models.Employees, { foreignKey: 'branch_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Attendances, { foreignKey: 'branch_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Employee_Trainings, { foreignKey: 'branch_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Branches.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    pincode: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    city: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    state: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    country: {
      type: DataTypes.TEXT,
      allowNull: false,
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
    modelName: 'Branches',
  });

  // Auto-generate `Department_id` before creation
  Branches.beforeCreate(async (branch, options) => {
    return sequelize.transaction(async (t) => {
      // Lock the latest announcement row to prevent concurrent modifications
      const lastBranch = await Branches.findOne({
        order: [['id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "BR";
      const initialId = "001";
      let newId = idPrefix + initialId;
  
      if (lastBranch) {
        const lastIdNumber = parseInt(lastBranch.id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      branch.id = newId;
    });
  });

  return Branches;
};
