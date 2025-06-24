'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.renameColumn(
      'Attendances',
      'alloted_offical_break_time',
      'alloted_official_break_time'
    );
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.renameColumn(
      'Attendances',
      'alloted_official_break_time',
      'alloted_offical_break_time'
    );
  }
};
