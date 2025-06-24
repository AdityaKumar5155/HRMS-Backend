'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Leave_Applications', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      leave_policy_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      leave_days: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0
      },
      is_paid_leave: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false
      },
      start: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      end: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      reason: {
        type: Sequelize.STRING(500),
        allowNull: false
      },
      supporting_document: {
        type: Sequelize.STRING,
        allowNull: true
      },
      action_by: {
        type: Sequelize.STRING,
        allowNull: true
      },
      employee_id: {
        type: Sequelize.STRING,
        allowNull: false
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
      createdAt: {
        type: 'TIMESTAMP',
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: 'TIMESTAMP',
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Foreign key constraints
    await queryInterface.addConstraint('Leave_Applications', {
      fields: ['leave_policy_id'],
      type: 'foreign key',
      name: 'fk_leave_applications_leave_policy',
      references: {
        table: 'Leave_Policies',
        field: 'id'
      },
      onDelete: 'NO ACTION',
      onUpdate: 'NO ACTION'
    });

    await queryInterface.addConstraint('Leave_Applications', {
      fields: ['action_by'],
      type: 'foreign key',
      name: 'fk_leave_applications_action_by_employee',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onDelete: 'NO ACTION',
      onUpdate: 'NO ACTION'
    });

    await queryInterface.addConstraint('Leave_Applications', {
      fields: ['employee_id'],
      type: 'foreign key',
      name: 'fk_leave_applications_employee',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Leave_Applications');
  }
};
