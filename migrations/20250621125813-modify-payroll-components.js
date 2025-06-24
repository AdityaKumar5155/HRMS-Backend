'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Payroll_Components', 'component_policy_id', {
      type: Sequelize.INTEGER,
      allowNull: false,
      references: {
        model: 'Payroll_Component_Policies',
        key: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addColumn('Payroll_Components', 'order', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 0,
    });

    await queryInterface.removeConstraint('Payroll_Components', 'payroll_components_ibfk_1');

    await queryInterface.removeIndex('Payroll_Components', 'unique_payroll_component_field');

    // await queryInterface.removeColumn('Payroll_Components', 'payroll_field');

    await queryInterface.addIndex('Payroll_Components', ['payroll_id', 'component_policy_id'], {
      unique: true,
      name: 'unique_payroll_component_policy'
    });

    await queryInterface.addConstraint('payroll_components', {
      fields: ['payroll_id'],
      type: 'foreign key',
      name: 'payroll_components_ibfk_1',
      references: {
        table: 'payrolls',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint('Payroll_Components', 'payroll_components_ibfk_1');
    await queryInterface.removeIndex('Payroll_Components', 'unique_payroll_component_policy');
    await queryInterface.addColumn('Payroll_Components', 'payroll_field', {
      type: Sequelize.STRING(100),
      allowNull: false
    })
    await queryInterface.addIndex('Payroll_Components', ['payroll_id', 'payroll_field'], {
      unique: true,
      name: 'unique_payroll_component_field',
    });

    await queryInterface.addConstraint('payroll_components', {
      fields: ['payroll_id'],
      type: 'foreign key',
      name: 'payroll_components_ibfk_1',
      references: {
        table: 'payrolls',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
    
    await queryInterface.removeColumn('Payroll_Components', 'order');
    await queryInterface.removeColumn('Payroll_Components', 'component_policy_id');
  },
};
