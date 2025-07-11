'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Profile_Update_History', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      employee_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      updated_by: {
        type: Sequelize.STRING,
        allowNull: false,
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

    // Add foreign key constraint
    await queryInterface.addConstraint('Profile_Update_History', {
      fields: ['employee_id'],
      type: 'foreign key',
      name: 'fk_profile_update_employee_id',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addConstraint('Profile_Update_History', {
      fields: ['updated_by'],
      type: 'foreign key',
      name: 'fk_profile_update_updated_by',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    // Add index on employee_id
    await queryInterface.addIndex('Profile_Update_History', ['employee_id'], {
      name: 'idx_profile_update_employee_id'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Profile_Update_History');
  }
};
