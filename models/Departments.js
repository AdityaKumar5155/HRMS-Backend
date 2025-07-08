'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Departments extends Model {
    static associate(models) {
      this.hasMany(models.Employees, { foreignKey: 'department_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Designations, { foreignKey: 'department_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Processes, { foreignKey: 'department_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Attendances, { foreignKey: 'department_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Employee_Trainings, { foreignKey: 'department_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Departments.init({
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
    modelName: 'Departments',
  });

  // Auto-generate `Department_id` before creation
  Departments.beforeCreate(async (department, options) => {
    return sequelize.transaction(async (t) => {
      // Lock the latest announcement row to prevent concurrent modifications
      const lastDepartment = await Departments.findOne({
        order: [['id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "DEPT";
      const initialId = "001";
      let newId = idPrefix + initialId;
  
      if (lastDepartment) {
        const lastIdNumber = parseInt(lastDepartment.id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      department.id = newId;
    });
  });

  return Departments;
};
