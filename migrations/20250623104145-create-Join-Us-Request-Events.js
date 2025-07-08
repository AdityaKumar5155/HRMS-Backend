'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Join_Us_Request_Events', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      name: {
        type: Sequelize.ENUM(
          'CREATED',
          'CANCELLED',
          'RECEIVED',
          'REVOKED',
          'PAYROLL GENERATED',
          'PAYROLL REVISED',
          'TRAINING STARTED',
          'TRAINING REVISED',
          'REATTEMPT REQUESTED',
          'ONBOARDED',
          'ONBOARDING REVISED',
          'JOINED'
        ),
        allowNull: false,
        defaultValue: 'CREATED'
      },
      description: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      join_us_request_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      action_by: {
        type: Sequelize.STRING,
        allowNull: false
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

    // Foreign key for join_us_request_id
    await queryInterface.addConstraint('Join_Us_Request_Events', {
      fields: ['join_us_request_id'],
      type: 'foreign key',
      name: 'fk_join_us_request_events_join_us_request_id',
      references: {
        table: 'Join_Us_Requests',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    // Foreign key for action_by
    await queryInterface.addConstraint('Join_Us_Request_Events', {
      fields: ['action_by'],
      type: 'foreign key',
      name: 'fk_join_us_request_events_action_by',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Join_Us_Request_Events');
  }
};
