'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Employee_Events extends Model {
    static associate(models) {
      this.belongsTo(models.Branches, {
        foreignKey: 'old_branch_id',
        as: 'OldBranch',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Branches, {
        foreignKey: 'new_branch_id',
        as: 'NewBranch',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Departments, {
        foreignKey: 'old_department_id',
        as: 'OldDepartment',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Departments, {
        foreignKey: 'new_department_id',
        as: 'NewDepartment',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Designations, {
        foreignKey: 'old_designation_id',
        as: 'OldDesignation',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Designations, {
        foreignKey: 'new_designation_id',
        as: 'NewDesignation',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Processes, {
        foreignKey: 'old_process_id',
        as: 'OldProcess',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Processes, {
        foreignKey: 'new_process_id',
        as: 'NewProcess',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Shifts, {
        foreignKey: 'old_shift_id',
        as: 'OldShift',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Shifts, {
        foreignKey: 'new_shift_id',
        as: 'NewShift',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Batches, {
        foreignKey: 'old_batch_id',
        as: 'OldBatch',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Batches, {
        foreignKey: 'new_batch_id',
        as: 'NewBatch',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Payrolls, {
        foreignKey: 'old_payroll_id',
        as: 'OldPayroll',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Payrolls, {
        foreignKey: 'new_payroll_id',
        as: 'NewPayroll',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.Employees, {
        foreignKey: 'employee_id',
        as: 'Employee',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
      this.belongsTo(models.Employees, {
        foreignKey: 'action_by',
        as: 'ActionTaker',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
    }
  }

  Employee_Events.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    name: {
        type: DataTypes.ENUM([
          'JOINED',
          'PROBATION STARTED',
          'PROBATION ENDED',
          'DEPARTMENT CHANGE',
          'DESIGNATION CHANGE',
          'PROCESS CHANGE',
          'BRANCH CHANGE',
          'EMPLOYEE SCHEDULING',
          'PAYROLL UPDATE',
          'TERMINATED',
          'RESIGNED',
          'LEFT COMPANY',
          'REJOINED'
        ]),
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
    modelName: 'Employee_Events',
    indexes: [
    {
      fields: ['employee_id']       // index on employee_id
    },
    {
      fields: ['name']        // index on event_type (if renamed from `name`)
    },
    {
      fields: ['createdAt']         // useful for time-based queries
    }
  ]
  });

  return Employee_Events;
};
