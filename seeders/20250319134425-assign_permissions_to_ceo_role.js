'use strict';

/** @type {import('sequelize-cli').Migration} */
// Sequelize seed file for inserting data into 'role_permissions'

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Deletes ALL existing entries in role_permissions
    await queryInterface.bulkDelete('Role_Permissions', null, {});

    // Insert new data by selecting permission names from the 'permissions' table
    const permissions = await queryInterface.sequelize.query(
      'SELECT id FROM Permissions;',
      { type: Sequelize.QueryTypes.SELECT }
    );

    const rolePermissions = permissions.map(permission => ({
      role_id: 1,
      permission_id: permission.id
    }));

    await queryInterface.bulkInsert('Role_Permissions', rolePermissions, {});
  },

  down: async (queryInterface, Sequelize) => {
    // Revert the seed
    await queryInterface.bulkDelete('Role_Permissions', { role_id: 1 }, {});
  }
};
