'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Step 1: Create table
    await queryInterface.createTable('Employee_Events', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      name: {
        type: Sequelize.ENUM([
          'JOINED',
          'PROBATION STARTED',
          'PROBATION ENDED',
          'DEPARTMENT CHANGE',
          'DESIGNATION CHANGE',
          'PROCESS CHANGE',
          'BRANCH CHANGE',
          'EMPLOYEE SCHEDULING',
          'PAYROLL UPDATE',
          'TERMINATED',
          'RESIGNED',
          'LEFT COMPANY',
          'REJOINED'
        ]),
        allowNull: false
      },
      employee_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      old_branch_id: {
        type: Sequelize.STRING,
        allowNull: true
      },
      new_branch_id: {
        type: Sequelize.STRING,
        allowNull: true
      },
      old_department_id: {
        type: Sequelize.STRING,
        allowNull: true
      },
      new_department_id: {
        type: Sequelize.STRING,
        allowNull: true
      },
      old_designation_id: {
        type: Sequelize.STRING,
        allowNull: true
      },
      new_designation_id: {
        type: Sequelize.STRING,
        allowNull: true
      },
      old_process_id: {
        type: Sequelize.STRING,
        allowNull: true
      },
      new_process_id: {
        type: Sequelize.STRING,
        allowNull: true
      },
      old_shift_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      new_shift_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      old_batch_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      new_batch_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      old_payroll_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      new_payroll_id: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      action_by: {
        type: Sequelize.STRING,
        allowNull: false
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

    // Step 2: Add foreign keys separately
    await queryInterface.addConstraint('Employee_Events', {
      fields: ['employee_id'],
      type: 'foreign key',
      name: 'fk_employee_events_employee_id',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addConstraint('Employee_Events', {
      fields: ['action_by'],
      type: 'foreign key',
      name: 'fk_employee_events_action_by',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    const fkFields = [
      ['old_branch_id', 'Branches'],
      ['new_branch_id', 'Branches'],
      ['old_department_id', 'Departments'],
      ['new_department_id', 'Departments'],
      ['old_designation_id', 'Designations'],
      ['new_designation_id', 'Designations'],
      ['old_process_id', 'Processes'],
      ['new_process_id', 'Processes'],
      ['old_payroll_id', 'Payrolls'],
      ['new_payroll_id', 'Payrolls'],
      ['new_batch_id', 'Batches'],
      ['old_batch_id', 'Batches'],
      ['new_shift_id', 'Shifts'],
      ['old_shift_id', 'Shifts'],
    ];

    for (const [field, table] of fkFields) {
      await queryInterface.addConstraint('Employee_Events', {
        fields: [field],
        type: 'foreign key',
        name: `fk_employee_events_${field}`,
        references: {
          table,
          field: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      });
    }

    // Step 3: Add indexes
    await queryInterface.addIndex('Employee_Events', ['employee_id']);
    await queryInterface.addIndex('Employee_Events', ['name']);
    await queryInterface.addIndex('Employee_Events', ['createdAt']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Employee_Events');
  }
};
