'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Join_Us_Payroll_Structure_Components', 'order');
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.addColumn('Join_Us_Payroll_Structure_Components', 'order', {
      type: Sequelize.INTEGER,
      allowNull: false
    })
  }
};
