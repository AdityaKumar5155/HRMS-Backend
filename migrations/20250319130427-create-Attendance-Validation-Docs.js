'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Attendance_Validation_Docs', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      attendance_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        unique: true,
      },
      validation_doc: {
        type: Sequelize.STRING,
        allowNull: false,
      },
    });

    // Add foreign key constraint for attendance_id
    await queryInterface.addConstraint('Attendance_Validation_Docs', {
      fields: ['attendance_id'],
      type: 'foreign key',
      name: 'fk_attendance_validation_docs_attendance_id',
      references: {
        table: 'Attendances',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Attendance_Validation_Docs');
  }
};
