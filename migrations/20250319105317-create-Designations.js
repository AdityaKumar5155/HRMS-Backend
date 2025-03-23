'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Designations', {
      designation_id: {
        type: Sequelize.STRING,
        primaryKey: true,
        allowNull: false,
      },
      designation_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      designation_description: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      department_id: {
        type: Sequelize.STRING,
        references: {
          model: 'Departments',
          key: 'department_id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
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
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Designations');
  }
};
