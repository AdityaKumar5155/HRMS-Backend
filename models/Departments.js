'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Departments extends Model {
    static associate(models) {
      this.hasMany(models.Employees, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Designations, { foreignKey: 'designation_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Processes, { foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Departments.init({
    department_id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    department_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    department_description: {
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
        order: [['department_id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "DEPT";
      const initialId = "001";
      let newId = idPrefix + initialId;
  
      if (lastDepartment) {
        const lastIdNumber = parseInt(lastDepartment.department_id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      department.department_id = newId;
    });
  });

  return Departments;
};
