'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const permissions = [
      { name: 'AUDIT JOINUS' },
      { name: 'MANAGE JOINUS' },
      { name: 'AUDIT PAYROLL' },
      { name: 'MANAGE PAYROLL' },
      { name: 'CREATE ANNOUNCEMENT' },
      { name: 'UPDATE ANNOUNCEMENT' },
      { name: 'AUDIT ANNOUNCEMENT' },
      { name: 'DELETE ANNOUNCEMENT' },
      { name: 'AUDIT ATTENDANCE' },
      { name: 'MANAGE ATTENDANCE' },
      { name: 'AUDIT LEAVE' },
      { name: 'AUDIT ROLE' },
      { name: 'CREATE ROLE' },
      { name: 'UPDATE ROLE' },
      { name: 'DELETE ROLE' }
    ];

    await queryInterface.bulkInsert('Permissions', permissions, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Permissions', {}, {});
  }
};
