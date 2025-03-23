'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Attendance_Validation_Docs', {
      attendance_validation_doc_id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      attendance_id: {
        type: Sequelize.INTEGER,
        unique: true,
        references: {
          model: 'Attendances',
          key: 'attendance_id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      validation_doc_url: {
        type: Sequelize.STRING,
        allowNull: false,
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Attendance_Validation_Docs');
  }
};
