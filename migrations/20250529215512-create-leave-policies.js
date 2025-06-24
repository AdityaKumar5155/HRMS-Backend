'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Step 1: Create table without constraints
    await queryInterface.createTable('Leave_Policies', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      applicable_time_from_onboard: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 90,
      },
      paid_leave_granted_per_month: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 1,
      },
      is_paid_leave: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
      },
      is_special_leave: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      is_ondemand_leave: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      createdAt: {
        type: 'TIMESTAMP',
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: 'TIMESTAMP',
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Step 2: Add unique constraint on name
    await queryInterface.addConstraint('Leave_Policies', {
      fields: ['name'],
      type: 'unique',
      name: 'unique_leave_policy_name'
    });

    // Step 3: Add indexes for performance tuning (optional but useful)
    await queryInterface.addIndex('Leave_Policies', ['is_active'], {
      name: 'idx_leave_policies_is_active'
    });

    await queryInterface.addIndex('Leave_Policies', ['is_paid_leave'], {
      name: 'idx_leave_policies_is_paid_leave'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeIndex('Leave_Policies', 'idx_leave_policies_is_active');
    await queryInterface.removeIndex('Leave_Policies', 'idx_leave_policies_is_paid_leave');
    await queryInterface.removeConstraint('Leave_Policies', 'unique_leave_policy_name');
    await queryInterface.dropTable('Leave_Policies');
  },
};
