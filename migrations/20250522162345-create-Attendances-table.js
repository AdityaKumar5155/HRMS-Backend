'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    // Step 1: Create table without foreign key constraints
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
      shift_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      batch_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      department_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      process_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      branch_id: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      total_checked_in_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },
      work_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },
      alloted_work_time: {
        type: Sequelize.TIME,
        allowNull: false,
      },
      alloted_offical_break_time: {
        type: Sequelize.TIME,
        allowNull: false,
      },
      official_break_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },
      alloted_personal_break_time: {
        type: Sequelize.TIME,
        allowNull: false,
      },
      personal_break_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },
      total_break_time: {
        type: Sequelize.TIME,
        allowNull: true,
      },
      is_working: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false,
      },
      on_break: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      checked_out: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      is_present: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false,
      },
      is_halftime: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false,
      },
      is_absent: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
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

    // Step 2: Add foreign key constraints with explicit names
    await queryInterface.addConstraint('Attendances', {
      fields: ['employee_id'],
      type: 'foreign key',
      name: 'fk_attendances_employee_id',
      references: {
        table: 'Employees',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    await queryInterface.addConstraint('Attendances', {
      fields: ['shift_id'],
      type: 'foreign key',
      name: 'fk_attendances_shift_id',
      references: {
        table: 'Shifts',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    await queryInterface.addConstraint('Attendances', {
      fields: ['batch_id'],
      type: 'foreign key',
      name: 'fk_attendances_batch_id',
      references: {
        table: 'Batches',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    await queryInterface.addConstraint('Attendances', {
      fields: ['department_id'],
      type: 'foreign key',
      name: 'fk_attendances_department_id',
      references: {
        table: 'Departments',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    await queryInterface.addConstraint('Attendances', {
      fields: ['process_id'],
      type: 'foreign key',
      name: 'fk_attendances_process_id',
      references: {
        table: 'Processes',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });

    await queryInterface.addConstraint('Attendances', {
      fields: ['branch_id'],
      type: 'foreign key',
      name: 'fk_attendances_branch_id',
      references: {
        table: 'Branches',
        field: 'id',
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Attendances');
  }
};
