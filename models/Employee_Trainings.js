'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Employee_Trainings extends Model {
    static associate(models) {
      this.belongsTo(models.Employees, { foreignKey: 'trainer_id', as: 'trainer' ,onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Join_Us_Requests, { foreignKey: 'join_us_request_id', as: 'request', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Branches, { foreignKey: 'branch_id', as: 'branch', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Departments, { foreignKey: 'department_id', as: 'department', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Designations, { foreignKey: 'designation_id', as: 'designation', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Processes, { foreignKey: 'process_id', as: 'process', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Shifts, { foreignKey: 'shift_id', as: 'shift', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Batches, { foreignKey: 'batch_id', as: 'batch', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Employee_Trainings.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    start_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    end_date: {
        type: DataTypes.DATEONLY,
        allowNull: false
    },
    remarks: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    is_active: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: true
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
    modelName: 'Employee_Trainings',
  });

  return Employee_Trainings;
};
