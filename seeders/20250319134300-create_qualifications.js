'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const qualifications = [
      { name: 'B.Tech' },
      { name: 'M.Tech' },
      { name: 'Ph.D' },
    ];

    await queryInterface.bulkInsert('Qualifications', qualifications, {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Qualifications', {}, {});
  }
};
