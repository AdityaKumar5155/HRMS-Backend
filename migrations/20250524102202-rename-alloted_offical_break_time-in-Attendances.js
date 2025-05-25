'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.renameColumn(
      'Attendances', // table name
      'alloted_offical_break_time', // old column name
      'alloted_official_break_time' // new column name
    );
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.renameColumn(
      'Attendances',
      'alloted_official_break_time',
      'alloted_offical_break_time'
    );
  }
};
