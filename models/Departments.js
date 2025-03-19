'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Departments extends Model {
    static associate(models) {
      this.hasMany(models.Employee, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Designation, { foreignKey: 'designation_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Process, { foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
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
    const lastDepartment = await Departments.findOne({
      order: [['department_id', 'DESC']], // Get the last inserted Department
    });

    const idPrefix = "DEPT";
    const initialId = "001";

    let firstId = idPrefix+initialId; // Default first ID

    if (lastDepartment) {
      const lastIdNumber = parseInt(lastDepartment.department_id.substring(1)); // Extract numeric part
      const nextIdNumber = lastIdNumber + 1;
      firstId = `${idPrefix}${nextIdNumber.toString().padStart(initialId.length, '0')}`; // Format to A001, A002...
    }

    department.department_id = firstId; // Assign new ID
  });

  return Departments;
};
