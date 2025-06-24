'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Payroll_Components', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      payroll_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      payroll_field: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      payroll_value: {
        type: Sequelize.FLOAT,
        allowNull: false,
      }
    });

    // Add foreign key constraint
    await queryInterface.addConstraint('Payroll_Components', {
      fields: ['payroll_id'],
      type: 'foreign key',
      name: 'fk_payroll_components_payroll_id',
      references: {
        table: 'Payrolls',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    // Add unique constraint
    await queryInterface.addConstraint('Payroll_Components', {
      fields: ['payroll_id', 'payroll_field'],
      type: 'unique',
      name: 'unique_payroll_id_field',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Payroll_Components');
  },
};
