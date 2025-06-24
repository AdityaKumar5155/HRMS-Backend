'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Step 1: Create table without inline foreign key constraint
    await queryInterface.createTable('Attendance_Validation_Docs', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      attendance_event_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      validation_doc: {
        type: Sequelize.STRING,
        allowNull: false,
      }
    });

    // Step 2: Add foreign key constraint with explicit name
    await queryInterface.addConstraint('Attendance_Validation_Docs', {
      fields: ['attendance_event_id'],
      type: 'foreign key',
      name: 'fk_validation_docs_attendance_event_id',
      references: {
        table: 'Attendance_Events',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Attendance_Validation_Docs');
  }
};
