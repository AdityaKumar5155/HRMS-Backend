'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Resignation_Applications', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      supporting_document: {
        type: Sequelize.STRING,
        allowNull: true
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
      status: {
        type: Sequelize.ENUM('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED'),
        allowNull: false,
        defaultValue: 'PENDING'
      },
      action_at: {
        type: Sequelize.DATE,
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

    // Add foreign key constraints with custom names
    await queryInterface.addConstraint('Resignation_Applications', {
      fields: ['employee_id'],
      type: 'foreign key',
      name: 'fk_resignation_employee',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addConstraint('Resignation_Applications', {
      fields: ['action_by'],
      type: 'foreign key',
      name: 'fk_resignation_approver',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    // Optionally, add indexes for faster lookup
    await queryInterface.addIndex('Resignation_Applications', ['employee_id'], {
      name: 'idx_resignation_employee_id'
    });

    await queryInterface.addIndex('Resignation_Applications', ['action_by'], {
      name: 'idx_resignation_action_by'
    });
  },

  down: async (queryInterface, Sequelize) => {
    // Remove indexes first
    await queryInterface.removeIndex('Resignation_Applications', 'idx_resignation_employee_id');
    await queryInterface.removeIndex('Resignation_Applications', 'idx_resignation_action_by');

    // Remove constraints
    await queryInterface.removeConstraint('Resignation_Applications', 'fk_resignation_employee');
    await queryInterface.removeConstraint('Resignation_Applications', 'fk_resignation_approver');

    // Drop table
    await queryInterface.dropTable('Resignation_Applications');
  }
};
