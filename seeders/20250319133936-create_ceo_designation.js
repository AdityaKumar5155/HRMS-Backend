'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Designations', [
      { 
        designation_id: 'DESIG001', 
        designation_name : 'CEO',
        designation_description : 'CEO DEPARTMENT',
        department_id: 'DEPT001'
      }
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Designations', { designation_id: 'DESIG001' }, {});
  }
};
