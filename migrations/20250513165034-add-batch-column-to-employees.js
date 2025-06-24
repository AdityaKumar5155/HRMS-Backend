'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add the column without the foreign key constraint
    await queryInterface.addColumn('Employees', 'batch_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    // Add the foreign key constraint separately with a custom name
    await queryInterface.addConstraint('Employees', {
      fields: ['batch_id'],
      type: 'foreign key',
      name: 'fk_employees_batch_id',
      references: {
        table: 'Batches',
        field: 'id',
      },
      onUpdate: 'NO ACTION',
      onDelete: 'NO ACTION',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Employees', 'batch_id');
  }
};
