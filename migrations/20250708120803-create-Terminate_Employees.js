'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Terminate_Employees', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      content: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      employee_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      action_by: {
        type: Sequelize.STRING,
        allowNull: true
      },
      notice_period_ends_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      employee_left_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Add named foreign key constraints
    await queryInterface.addConstraint('Terminate_Employees', {
      fields: ['employee_id'],
      type: 'foreign key',
      name: 'fk_terminate_employee',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addConstraint('Terminate_Employees', {
      fields: ['action_by'],
      type: 'foreign key',
      name: 'fk_terminate_action_by',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    // Optional indexes
    await queryInterface.addIndex('Terminate_Employees', ['employee_id'], {
      name: 'idx_terminate_employee_id'
    });

    await queryInterface.addIndex('Terminate_Employees', ['action_by'], {
      name: 'idx_terminate_action_by'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove indexes first
    await queryInterface.removeIndex('Terminate_Employees', 'idx_terminate_employee_id');
    await queryInterface.removeIndex('Terminate_Employees', 'idx_terminate_action_by');

    // Remove constraints
    await queryInterface.removeConstraint('Terminate_Employees', 'fk_terminate_employee');
    await queryInterface.removeConstraint('Terminate_Employees', 'fk_terminate_action_by');

    // Drop table
    await queryInterface.dropTable('Terminate_Employees');
  }
};
