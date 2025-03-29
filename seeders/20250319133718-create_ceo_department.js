'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Departments', [
      { 
        id: 'DEPT001', 
        name : 'CEO',
        department_description : 'CEO DEPARTMENT'
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Departments', { id: 'DEPT001' }, {});
  }
};
