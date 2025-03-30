'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Branches', [
      { 
        id: 'BR001',
        name: 'Remote Branch',
        address: 'Online Branch',
        pincode: '000000',
        city: 'online',
        state: 'online',
        country: 'online'
      },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Branches', { id: 'BR001' }, {});
  }
};
