'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Processes extends Model {
    static associate(models) {
      this.belongsTo(models.Departments, { foreignKey: 'department_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Employees, { foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Shifts, { foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Attendances, { foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Employee_Trainings, { foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Processes.init({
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
        allowNull: true,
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
    modelName: 'Processes',
  });

  // Auto-generate `Department_id` before creation
  Processes.beforeCreate(async (process, options) => {
    return sequelize.transaction(async (t) => {
      // Lock the latest announcement row to prevent concurrent modifications
      const lastProcess = await Processes.findOne({
        order: [['id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "PROC";
      const initialId = "001";
      let newId = idPrefix + initialId;
  
      if (lastProcess) {
        const lastIdNumber = parseInt(lastProcess.id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      process.id = newId;
    });
  });

  return Processes;
};
