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
        references: {
            model: 'Payrolls',
            key: 'payroll_id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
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
    
    await queryInterface.addIndex('Payroll_Components', ['payroll_id', 'payroll_field'], {
      unique: true,
      name: 'unique_payroll_component_field',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Payroll_Components');
  },
};
