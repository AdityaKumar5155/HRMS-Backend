'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Employee_Roles extends Model {
    
    static associate(models) {
      this.belongsTo(models.Employees, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Roles, { foreignKey: 'role_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }
  Employee_Roles.init({
    role_id: {
      type: DataTypes.INTEGER,
      primaryKey: true
    },
    employee_id: {
      type: DataTypes.STRING,
      primaryKey: true
    }
  }, {
    sequelize,
    timestamps: false,
    modelName: 'Employee_Roles',
  });
  return Employee_Roles;
};