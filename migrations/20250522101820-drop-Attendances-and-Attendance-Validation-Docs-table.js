'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.dropTable('Attendance_Validation_Docs');
    await queryInterface.dropTable('Attendances');
  },

  async down(queryInterface, Sequelize) {
    // Recreate Attendances table (without inline FK)
    await queryInterface.createTable('Attendances', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      employee_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      event: {
        type: Sequelize.STRING,
        allowNull: false,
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

    // Add named FK constraint to Attendances
    await queryInterface.addConstraint('Attendances', {
      fields: ['employee_id'],
      type: 'foreign key',
      name: 'fk_attendances_employee_id',
      references: {
        table: 'Employees',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    // Recreate Attendance_Validation_Docs table (without inline FK)
    await queryInterface.createTable('Attendance_Validation_Docs', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
      },
      attendance_id: {
        type: Sequelize.INTEGER,
        unique: true,
      },
      validation_doc: {
        type: Sequelize.STRING,
        allowNull: false,
      },
    });

    // Add named FK constraint to Attendance_Validation_Docs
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
  }
};
