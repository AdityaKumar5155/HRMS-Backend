'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Employees', 'batch_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Batches',
        key: 'id'
      },
      onUpdate: 'NO ACTION',
      onDelete: 'NO ACTION',
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Employees', 'batch_id');
  }
};
