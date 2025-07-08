'use strict';
const {
  Model
} = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Batches extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasMany(models.Employees, { foreignKey : 'batch_id', onDelete : 'NO ACTION', onUpdate: 'NO ACTION' })
      this.belongsTo(models.Shifts, { foreignKey : 'shift_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' })
      this.hasMany(models.Batch_Breaks, { foreignKey : 'batch_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Attendances, { foreignKey : 'batch_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Employee_Trainings, { foreignKey: 'batch_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }
  Batches.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    name: {
      type: DataTypes.STRING(100),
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
    modelName: 'Batches',
    indexes: [
      {
        unique: true,
        fields: ['shift_id', 'name']
      }
    ]
  });

  return Batches;
};