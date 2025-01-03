'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class payroll extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.employees, {foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE'});
      this.belongsTo(models.managers, {foreignKey:'manager_id', onDelete: 'CASCADE', onUpdate: 'CASCADE'});
    }
  }
  payroll.init({
    payroll_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    employee_id: {
      type: DataTypes.INTEGER,
    },
    manager_id: {
      type: DataTypes.INTEGER,
    },
    salary_amount: {
      type: DataTypes.DECIMAL(10, 2),
    },
    bonus: {
      type: DataTypes.DECIMAL(10, 2),
    },
    deductions: {
      type: DataTypes.DECIMAL(10, 2),
    },
    payslip_url: {
      type: DataTypes.STRING(255),
    },
    payment_date: {
      type: DataTypes.DATE,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
      onUpdate: 'CURRENT_TIMESTAMP'
    }
  }, {
    sequelize,
    modelName: 'payroll',
  });
  return payroll;
};