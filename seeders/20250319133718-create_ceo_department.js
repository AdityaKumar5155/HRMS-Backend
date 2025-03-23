'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Departments', [
      { 
        department_id: 'DEPT001', 
        department_name : 'CEO',
        department_description : 'CEO DEPARTMENT'
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Departments', { department_id: 'DEPT001' }, {});
  }
};
