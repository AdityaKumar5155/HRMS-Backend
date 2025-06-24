'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Employees', 'shift_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
    });

    // Add foreign key constraint separately with explicit name
    await queryInterface.addConstraint('Employees', {
      fields: ['shift_id'],
      type: 'foreign key',
      name: 'fk_employees_shift_id',
      references: {
        table: 'Shifts',
        field: 'id',
      },
      onUpdate: 'NO ACTION',
      onDelete: 'NO ACTION',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Employees', 'shift_id');
  }
};
