'use strict';

/** @type {import('sequelize-cli').Migration} **/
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
        allowNull: false,
        references: {
          model: 'Leave_Policies',
          key: 'id'
        }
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
        allowNull: true,
        references: {
          model: 'Employees',
          key: 'id'
        }
      },
      employee_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'Employees',
          key: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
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
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Leave_Applications');
  }
};
