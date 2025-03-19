'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Processes extends Model {
    static associate(models) {
      this.belongsTo(models.Departments, { foreignKey: 'department_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Employees, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Processes.init({
    process_id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    process_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    process_description: {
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
        order: [['process_id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "PROC";
      const initialId = "001";
      let newId = idPrefix + initialId;
  
      if (lastProcess) {
        const lastIdNumber = parseInt(lastProcess.process_id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      process.process_id = newId;
    });
  });

  return Processes;
};
