'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Employee_Roles', {
      role_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        primaryKey: true,
      },
      employee_id: {
        type: Sequelize.STRING,
        allowNull: false,
        primaryKey: true,
      },
    });

    // Add foreign key for role_id
    await queryInterface.addConstraint('Employee_Roles', {
      fields: ['role_id'],
      type: 'foreign key',
      name: 'fk_employee_roles_role_id',
      references: {
        table: 'Roles',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    // Add foreign key for employee_id
    await queryInterface.addConstraint('Employee_Roles', {
      fields: ['employee_id'],
      type: 'foreign key',
      name: 'fk_employee_roles_employee_id',
      references: {
        table: 'Employees',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Employee_Roles');
  },
};
