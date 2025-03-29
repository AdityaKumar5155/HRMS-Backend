'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Processes', [
      { 
        id: 'PROC001',
        name: 'CEO',
        process_description: 'CEO Process',
        department_id: 'DEPT001'
      },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Processes', { id: 'PROC001' }, {});
  }
};
