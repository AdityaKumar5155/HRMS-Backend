'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Designations extends Model {
    static associate(models) {
      this.belongsTo(models.Departments, { foreignKey: 'department_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Employees, { foreignKey: 'designation_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Employee_Trainings, { foreignKey: 'designation_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Designations.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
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
    modelName: 'Designations',
  });

  // Auto-generate `Department_id` before creation
  Designations.beforeCreate(async (designation, options) => {
    return sequelize.transaction(async (t) => {
      // Lock the latest announcement row to prevent concurrent modifications
      const lastDesignation = await Designations.findOne({
        order: [['id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "DESIG";
      const initialId = "001";
      let newId = idPrefix + initialId;
  
      if (lastDesignation) {
        const lastIdNumber = parseInt(lastDesignation.id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      designation.id = newId;
    });
  });

  return Designations;
};
