'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Employee_Roles', [
      { employee_id: 'EMP100001', role_id: 1 },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Employee_Roles', { employee_id: 'EMP100001', role_id: 1 }, {});
  }
};
