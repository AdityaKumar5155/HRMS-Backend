'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // 1. Add new columns
      await queryInterface.addColumn('Payroll_Components', 'component_policy_id', {
        type: Sequelize.INTEGER,
        allowNull: false
      }, { transaction });

      await queryInterface.addConstraint('Payroll_Components', {
        fields: ['component_policy_id'],
        type: 'foreign key',
        name: 'fk_component_policy_id',
        references: {
          table: 'Payroll_Component_Policies',
          field: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        transaction
      });

      await queryInterface.addColumn('Payroll_Components', 'order', {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      }, { transaction });

      // 2. Remove existing constraints and column
      await queryInterface.removeConstraint('Payroll_Components', 'fk_payroll_components_payroll_id', { transaction }).catch(() => {});
      await queryInterface.removeConstraint('Payroll_Components', 'unique_payroll_id_field', { transaction }).catch(() => {});
      await queryInterface.removeColumn('Payroll_Components', 'payroll_field', { transaction });

      // 3. Add updated constraints
      await queryInterface.addConstraint('Payroll_Components', {
        fields: ['payroll_id', 'component_policy_id'],
        type: 'unique',
        name: 'unique_payroll_component_policy',
        transaction
      });

      await queryInterface.addConstraint('Payroll_Components', {
        fields: ['payroll_id'],
        type: 'foreign key',
        name: 'payroll_components_ibfk_1',
        references: {
          table: 'Payrolls',
          field: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
        transaction
      });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      // Remove new constraints
      await queryInterface.removeConstraint('Payroll_Components', 'payroll_components_ibfk_1', { transaction });
      await queryInterface.removeConstraint('Payroll_Components', 'unique_payroll_component_policy', { transaction });

      // Restore old column and constraints
      await queryInterface.addColumn('Payroll_Components', 'payroll_field', {
        type: Sequelize.STRING(100),
        allowNull: false,
      }, { transaction });

      await queryInterface.addConstraint('Payroll_Components', {
        fields: ['payroll_id', 'payroll_field'],
        type: 'unique',
        name: 'unique_payroll_id_field',
        transaction
      });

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
        transaction
      });

      // Remove new columns
      await queryInterface.removeColumn('Payroll_Components', 'order', { transaction });
      await queryInterface.removeColumn('Payroll_Components', 'component_policy_id', { transaction });

      await transaction.commit();
    } catch (error) {
      await transaction.rollback();
      throw error;
    }
  }
};
