'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Employee_Roles', {
      role_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
      },
      employee_id: {
        type: Sequelize.STRING,
        primaryKey: true,
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Employee_Roles');
  }
};