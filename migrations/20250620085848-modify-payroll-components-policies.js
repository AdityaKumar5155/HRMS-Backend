'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // Remove old column
      await queryInterface.removeColumn('Payroll_Component_Policies', 'type', { transaction });

      // Add new calculation fields
      await queryInterface.addColumn('Payroll_Component_Policies', 'calculation_type', {
        type: Sequelize.ENUM('BASIC %', 'GROSS %', 'COMPONENT %', 'MANUAL'),
        allowNull: false,
        defaultValue: 'MANUAL',
      }, { transaction });

      await queryInterface.addColumn('Payroll_Component_Policies', 'percentage', {
        type: Sequelize.FLOAT,
        allowNull: true,
      }, { transaction });

      await queryInterface.addColumn('Payroll_Component_Policies', 'cap_amount', {
        type: Sequelize.FLOAT,
        allowNull: true,
      }, { transaction });

      await queryInterface.addColumn('Payroll_Component_Policies', 'category', {
        type: Sequelize.ENUM('GROSS', 'EMPLOYEE DEDUCTIONS', 'EMPLOYER CONTRIBUTIONS'),
        allowNull: false,
        defaultValue: 'GROSS',
      }, { transaction });

      await queryInterface.addColumn('Payroll_Component_Policies', 'target_component_id', {
        type: Sequelize.INTEGER,
        allowNull: true,
        references: {
          model: 'Payroll_Component_Policies',
          key: 'id',
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      }, { transaction });

      await queryInterface.addColumn('Payroll_Component_Policies', 'is_active', {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      }, { transaction });

      // Replace old constraint
      await queryInterface.removeConstraint('Payroll_Component_Policies', 'unique_payroll_component_policy_name', { transaction }).catch(() => {});
      await queryInterface.addConstraint('Payroll_Component_Policies', {
        fields: ['name', 'category'],
        type: 'unique',
        name: 'unique_payroll_component_policy_name_per_category'
      }, { transaction });

      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },

  down: async (queryInterface, Sequelize) => {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // Remove unique constraint
      await queryInterface.removeConstraint('Payroll_Component_Policies', 'unique_payroll_component_policy_name_per_category', { transaction });

      // Restore old constraint
      await queryInterface.addConstraint('Payroll_Component_Policies', {
        fields: ['name'],
        type: 'unique',
        name: 'unique_payroll_component_policy_name'
      }, { transaction });

      // Remove new columns
      await queryInterface.removeColumn('Payroll_Component_Policies', 'is_active', { transaction });
      await queryInterface.removeColumn('Payroll_Component_Policies', 'target_component_id', { transaction });
      await queryInterface.removeColumn('Payroll_Component_Policies', 'category', { transaction });
      await queryInterface.removeColumn('Payroll_Component_Policies', 'cap_amount', { transaction });
      await queryInterface.removeColumn('Payroll_Component_Policies', 'percentage', { transaction });
      await queryInterface.removeColumn('Payroll_Component_Policies', 'calculation_type', { transaction });

      // Restore `type` column
      await queryInterface.addColumn('Payroll_Component_Policies', 'type', {
        type: Sequelize.STRING(50),
        allowNull: false,
      }, { transaction });

      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }
};
