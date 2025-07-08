'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Join_Us_Payroll_Structure_Components', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true
      },
      payroll_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      component_policy_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      payroll_value: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: false,
        defaultValue: 0
      },
      order: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Add foreign key for payroll_id
    await queryInterface.addConstraint('Join_Us_Payroll_Structure_Components', {
      fields: ['payroll_id'],
      type: 'foreign key',
      name: 'fk_join_us_payroll_structure_components_payroll_id',
      references: {
        table: 'Join_Us_Payroll_Structures',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    // Add foreign key for component_policy_id
    await queryInterface.addConstraint('Join_Us_Payroll_Structure_Components', {
      fields: ['component_policy_id'],
      type: 'foreign key',
      name: 'fk_join_us_payroll_structure_components_component_policy_id',
      references: {
        table: 'Payroll_Component_Policies',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Join_Us_Payroll_Structure_Components');
  }
};
