'use strict';
const {
  Model
} = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Shifts extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasMany(models.Employees, { foreignKey : 'shift_id', onDelete : 'NO ACTION', onUpdate: 'NO ACTION' })
      this.belongsTo(models.Processes, { foreignKey : 'process_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' })
      this.hasMany(models.Batches, { foreignKey : 'shift_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' })
      this.hasMany(models.Attendances, { foreignKey : 'shift_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' })
      this.hasMany(models.Employee_Trainings, { foreignKey: 'shift_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }
  Shifts.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
      allowNull: false
    },
    start: {
      type: DataTypes.TIME,
      allowNull: false,
    },
    end: {
      type: DataTypes.TIME,
      allowNull: false
    },
    work_duration_minutes: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    personal_break_duration_minutes: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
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
    modelName: 'Shifts',
    indexes: [
      {
        unique: true,
        fields: ['process_id', 'name']
      }
    ]
  });

  return Shifts;
};