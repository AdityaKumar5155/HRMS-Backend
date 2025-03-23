'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const permissions = [
      { permission_name: 'AUDIT JOINUS' },
      { permission_name: 'MANAGE JOINUS' },
      { permission_name: 'AUDIT PAYROLL' },
      { permission_name: 'MANAGE PAYROLL' },
      { permission_name: 'CREATE ANNOUNCEMENT' },
      { permission_name: 'UPDATE ANNOUNCEMENT' },
      { permission_name: 'AUDIT ANNOUNCEMENT' },
      { permission_name: 'DELETE ANNOUNCEMENT' },
      { permission_name: 'AUDIT ATTENDANCE' },
      { permission_name: 'MANAGE ATTENDANCE' },
      { permission_name: 'AUDIT LEAVE' },
      { permission_name: 'AUDIT ROLE' },
      { permission_name: 'CREATE ROLE' },
      { permission_name: 'UPDATE ROLE' },
      { permission_name: 'DELETE ROLE' }
    ];

    await queryInterface.bulkInsert('Permissions', permissions, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Permissions', {}, {});
  }
};
