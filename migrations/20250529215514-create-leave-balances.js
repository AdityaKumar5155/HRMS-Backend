'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Leave_Balances', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      available_leave: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      leaves_in_process: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      employee_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      leave_policy_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      createdAt: {
        type: 'TIMESTAMP',
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: 'TIMESTAMP',
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Foreign Key Constraints
    await queryInterface.addConstraint('Leave_Balances', {
      fields: ['employee_id'],
      type: 'foreign key',
      name: 'fk_leave_balances_employee',
      references: {
        table: 'Employees',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Leave_Balances', {
      fields: ['leave_policy_id'],
      type: 'foreign key',
      name: 'fk_leave_balances_leave_policy',
      references: {
        table: 'Leave_Policies',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    // Composite Unique Index
    await queryInterface.addConstraint('Leave_Balances', {
      fields: ['employee_id', 'leave_policy_id'],
      type: 'unique',
      name: 'unique_leave_balance_employee_policy',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Leave_Balances');
  },
};
