'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Branch_Batch_Supervisors extends Model {
    
    static associate(models) {
      this.belongsTo(models.Branches, { foreignKey: 'branch_id', as: 'branch', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Batches, { foreignKey: 'batch_id', as:'batch', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Employees, { foreignKey: 'supervisor_id', as: 'supervisor', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }
  Branch_Batch_Supervisors.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    branch_id: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    batch_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    supervisor_id: {
      type: DataTypes.STRING,
      allowNull: false,
    }
  }, {
    sequelize,
    modelName: 'Branch_Batch_Supervisors',
    timestamps: false,
    indexes: [
      {
        unique: true,
        fields: ['branch_id', 'batch_id'],
        name: 'unique_branch_batch'
      },
      {
        unique: true,
        fields: ['supervisor_id'],
        name: 'unique_supervisor'
      }
    ]
  });

  return Branch_Batch_Supervisors;
};