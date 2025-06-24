'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('Payroll_Component_Policies', 'type');
    await queryInterface.addColumn('Payroll_Component_Policies', 'calculation_type', {
      type: Sequelize.ENUM('BASIC %', 'GROSS %', 'COMPONENT %', 'MANUAL'),
      allowNull: false,
      defaultValue: 'MANUAL',
    });
    await queryInterface.addColumn('Payroll_Component_Policies', 'percentage', {
      type: Sequelize.FLOAT,
      allowNull: true,
    });
    await queryInterface.addColumn('Payroll_Component_Policies', 'cap_amount', {
      type: Sequelize.FLOAT,
      allowNull: true,
    });
    await queryInterface.addColumn('Payroll_Component_Policies', 'category', {
      type: Sequelize.ENUM('GROSS', 'EMPLOYEE DEDUCTIONS', 'EMPLOYER CONTRIBUTIONS'),
      allowNull: false,
      defaultValue: 'GROSS',
    });
    await queryInterface.addColumn('Payroll_Component_Policies', 'target_component_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Payroll_Component_Policies',
        key: 'id',
      }
    });
    await queryInterface.addColumn('Payroll_Component_Policies', 'is_active', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: true
    });
    await queryInterface.removeConstraint('Payroll_Component_Policies', 'name').catch(() => {});
    await queryInterface.addConstraint('Payroll_Component_Policies', {
      fields: ['name', 'category'],
      type: 'unique',
      name: 'unique_name_per_category'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeConstraint('Payroll_Component_Policies', 'unique_name_per_category');
    await queryInterface.addConstraint('Payroll_Component_Policies', {
      fields: ['name'],
      type: 'unique',
      name: 'name'
    });
    await queryInterface.removeColumn('Payroll_Component_Policies', 'is_active');
    await queryInterface.removeColumn('Payroll_Component_Policies', 'target_component_id');
    await queryInterface.removeColumn('Payroll_Component_Policies', 'category');
    await queryInterface.removeColumn('Payroll_Component_Policies', 'cap_amount');
    await queryInterface.removeColumn('Payroll_Component_Policies', 'percentage');
    await queryInterface.removeColumn('Payroll_Component_Policies', 'calculation_type');
    await queryInterface.addColumn('Payroll_Component_Policies', 'type', {
      type: Sequelize.STRING(50),
      allowNull: false
    });
  },
};
