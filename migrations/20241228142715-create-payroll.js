'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('payrolls', {
      payroll_id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      employee_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'employees',
          key: 'employee_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      manager_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'managers',
          key: 'manager_id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
      },
      salary_amount: {
        type: Sequelize.DECIMAL(10, 2),
      },
      bonus: {
        type: Sequelize.DECIMAL(10, 2),
      },
      deductions: {
        type: Sequelize.DECIMAL(10, 2),
      },
      payslip_url: {
        type: Sequelize.STRING(255),
      },
      payment_date: {
        type: Sequelize.DATE,
      },
      createdAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('payrolls');
  }
};