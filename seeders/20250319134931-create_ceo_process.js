'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Processes', [
      { 
        process_id: 'PROC001',
        process_name: 'CEO',
        process_description: 'CEO Process',
        department_id: 'DEPT001'
      },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Processes', { process_id: 'PROC001' }, {});
  }
};
