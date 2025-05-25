'use strict';
const {
  Model
} = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Attendances extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.Employees, { foreignKey : 'employee_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } );
      this.hasMany(models.Attendance_Events, { foreignKey : 'attendance_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } );
      this.belongsTo(models.Departments, {foreignKey: 'department_id', onDelete: 'CASCADE', onUpdate: 'CASCADE'});
      this.belongsTo(models.Processes, {foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE'});
      this.belongsTo(models.Branches, {foreignKey: 'branch_id', onDelete: 'CASCADE', onUpdate: 'CASCADE'});
      this.belongsTo(models.Shifts, {foreignKey: 'shift_id', onDelete: 'CASCADE', onUpdate: 'CASCADE'});
      this.belongsTo(models.Batches, {foreignKey: 'batch_id', onDelete: 'CASCADE', onUpdate: 'CASCADE'});
    }
  } 
  Attendances.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    total_checked_in_time: {
      type: DataTypes.TIME,
      allowNull: true
    },
    work_time: {
      type: DataTypes.TIME,
      allowNull: true
    },
    alloted_work_time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    alloted_official_break_time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    official_break_time: {
      type: DataTypes.TIME,
      allowNull: true
    },
    alloted_personal_break_time: {
      type: DataTypes.TIME,
      allowNull: false
    },
    personal_break_time: {
      type: DataTypes.TIME,
      allowNull: true
    },
    total_break_time: {
      type: DataTypes.TIME,
      allowNull: true
    },
    is_working: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false
    },
    on_break: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    checked_out: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    is_present: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
      allowNull: false
    },
    is_halftime: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    is_absent: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
      allowNull: false
    },
    created_at_formatted_ist: {
      type: DataTypes.VIRTUAL,
      get() {
        return UTCtoIST(this.getDataValue('createdAt'));
      }
    },
    updated_at_formatted_ist: {
      type: DataTypes.VIRTUAL,
      get() {
        return UTCtoIST(this.getDataValue('updatedAt'));
      }
    }
  }, {
    sequelize,
    timestamps: true,
    modelName: 'Attendances',
  });
  return Attendances;
};