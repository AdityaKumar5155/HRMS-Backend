'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const permissions = [
      { permission_name: 'CREATE_MANAGER' },
      { permission_name: 'UPDATE_MANAGER' },
      { permission_name: 'AUDIT_MANAGER' },
      { permission_name: 'CREATE_ANNOUNCEMENT' },
      { permission_name: 'UPDATE_ANNOUNCEMENT' },
      { permission_name: 'DELETE_ANNOUNCEMENT' },
      { permission_name: 'AUDIT_ANNOUNCEMENT' },
      { permission_name: 'CREATE_EMPLOYEE' },
      { permission_name: 'UPDATE_EMPLOYEE' },
      { permission_name: 'AUDIT_EMPLOYEE' },
      { permission_name: 'UPDATE_ATTENDANCE' },
      { permission_name: 'AUDIT_ATTENDANCE' },
      { permission_name: 'UPDATE_LEAVE' },
      { permission_name: 'AUDIT_LEAVE' },
      { permission_name: 'CREATE_PAYROLL' },
      { permission_name: 'UPDATE_PAYROLL' },
      { permission_name: 'AUDIT_PAYROLL' },
      { permission_name: 'CREATE_ROLE' },
      { permission_name: 'UPDATE_ROLE' },
      { permission_name: 'DELETE_ROLE' },
      { permission_name: 'AUDIT_ROLE' },
    ];

    await queryInterface.bulkInsert('permissions', permissions, {});
  },

  down: async (queryInterface, Sequelize) => {
    const permissionNames = [
      'CREATE_MANAGER',
      'UPDATE_MANAGER',
      'AUDIT_MANAGER',
      'CREATE_ANNOUNCEMENT',
      'UPDATE_ANNOUNCEMENT',
      'DELETE_ANNOUNCEMENT',
      'AUDIT_ANNOUNCEMENT',
      'CREATE_EMPLOYEE',
      'UPDATE_EMPLOYEE',
      'AUDIT_EMPLOYEE',
      'UPDATE_ATTENDANCE',
      'AUDIT_ATTENDANCE',
      'UPDATE_LEAVE',
      'AUDIT_LEAVE',
      'CREATE_PAYROLL',
      'UPDATE_PAYROLL',
      'AUDIT_PAYROLL',
      'CREATE_ROLE',
      'UPDATE_ROLE',
      'DELETE_ROLE',
      'AUDIT_ROLE',
    ];

    await queryInterface.bulkDelete('permissions', {
      permission_name: {
        [Sequelize.Op.in]: permissionNames,
      },
    }, {});
  }
};
