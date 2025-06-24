'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeIndex('Join_Us_Requests', 'join_us_requests_email_unique');
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addIndex('Join_Us_Requests', ['email'], {
      unique: true,
      name: 'join_us_requests_email_unique'
    });
  }
};
