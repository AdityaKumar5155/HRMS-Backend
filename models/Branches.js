'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Branches extends Model {
    static associate(models) {
      this.belongsTo(models.Employees, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Designations, { foreignKey: 'designation_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Processes, { foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Branches.init({
    branch_id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    branch_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    branch_address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    branch_pincode: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    branch_city: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    branch_state: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    branch_country: {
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
        order: [['branch_id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "BR";
      const initialId = "001";
      let newId = idPrefix + initialId;
  
      if (lastBranch) {
        const lastIdNumber = parseInt(lastBranch.branch_id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      branch.branch_id = newId;
    });
  });

  return Branches;
};
