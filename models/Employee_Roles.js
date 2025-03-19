'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Employee_Roles extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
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