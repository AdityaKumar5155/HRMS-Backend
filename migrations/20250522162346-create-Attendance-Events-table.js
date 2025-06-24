'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    // Step 1: Create table without inline FK
    await queryInterface.createTable('Attendance_Events', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      attendance_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      event_name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      event_type: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
      },
    });

    // Step 2: Add named foreign key constraint
    await queryInterface.addConstraint('Attendance_Events', {
      fields: ['attendance_id'],
      type: 'foreign key',
      name: 'fk_attendance_events_attendance_id',
      references: {
        table: 'Attendances',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Attendance_Events');
  }
};
