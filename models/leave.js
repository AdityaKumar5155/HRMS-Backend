'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class leave extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.employees, { foreignKey : 'employee_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
      this.belongsTo(models.managers, { foreignKey : 'manager_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
    }
  }
  leave.init({
    leave_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    employee_id: {
      type: DataTypes.INTEGER,
    },
    leave_type: {
      type: DataTypes.STRING(50),
    },
    start_date: {
      type: DataTypes.DATE,
    },
    end_date: {
      type: DataTypes.DATE,
    },
    manager_id: {
      type: DataTypes.INTEGER
    },
    status: {
      type: DataTypes.ENUM('Pending', 'Approved', 'Rejected'),
      defaultValue: 'Pending',
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: sequelize.literal('CURRENT_TIMESTAMPP'),
      onUpdate: 'CURRENT_TIMESTAMP'
    }
  }, {
    sequelize,
    modelName: 'leave',
  });
  return leave;
};