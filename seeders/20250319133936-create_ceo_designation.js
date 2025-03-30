'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Designations', [
      { 
        id: 'DESIG001', 
        name : 'CEO',
        description : 'CEO DEPARTMENT',
        department_id: 'DEPT001'
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Designations', { name: 'DESIG001' }, {});
  }
};
