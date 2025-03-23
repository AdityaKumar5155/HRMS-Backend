'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Branches', {
      branch_id: {
        type: Sequelize.STRING,
        primaryKey: true,
        allowNull: false,
      },
      branch_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      branch_address: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      branch_pincode: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      branch_city: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      branch_state: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      branch_country: {
        type: Sequelize.TEXT,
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
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Branches');
  }
};

