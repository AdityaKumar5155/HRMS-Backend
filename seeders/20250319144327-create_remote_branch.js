'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Branches', [
      { 
        branch_id: 'BR001',
        branch_name: 'Remote Branch',
        branch_address: 'Online Branch',
        branch_pincode: '000000',
        branch_city: 'online',
        branch_state: 'online',
        branch_country: 'online'
      },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Branches', { branch_id: 'BR001' }, {});
  }
};
