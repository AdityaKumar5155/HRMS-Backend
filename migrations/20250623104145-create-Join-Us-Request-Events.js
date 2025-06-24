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
          'REATTEMPT REQUESTED',
          'ONBOARDED'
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
        allowNull: false,
        references: {
          model: 'Join_Us_Requests',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      action_by: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'Employees',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Join_Us_Request_Events');
  }
};
