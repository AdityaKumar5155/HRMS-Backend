'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Shifts', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      start: {
        type: Sequelize.TIME,
        allowNull: false,
      },
      end: {
        type: Sequelize.TIME,
        allowNull: false
      },
      work_duration_minutes:{
        type: Sequelize.INTEGER,
        allowNull: false
      },
      personal_break_duration_minutes:{
        type: Sequelize.INTEGER,
        allowNull: false
      },
      process_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'Processes', // ensure this matches the table name in your DB
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE',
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
      }
    });

    // Add composite unique constraint
    await queryInterface.addConstraint('Shifts', {
      fields: ['process_id', 'name'],
      type: 'unique',
      name: 'unique_process_shift_name'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Shifts');
  }
};
