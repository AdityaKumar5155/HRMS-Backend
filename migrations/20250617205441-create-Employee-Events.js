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
      event_type: { // previously 'name'
        type: Sequelize.STRING,
        allowNull: false
      },
      old_ctc: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
      },
      new_ctc: {
        type: Sequelize.DECIMAL(10, 2),
        allowNull: true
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
      effective_from: {
        type: Sequelize.DATEONLY,
        allowNull: true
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

    const fkFields = [
      ['old_branch_id', 'Branches'],
      ['new_branch_id', 'Branches'],
      ['old_department_id', 'Departments'],
      ['new_department_id', 'Departments'],
      ['old_designation_id', 'Designations'],
      ['new_designation_id', 'Designations'],
      ['old_process_id', 'Processes'],
      ['new_process_id', 'Processes']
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
    await queryInterface.addIndex('Employee_Events', ['event_type']);
    await queryInterface.addIndex('Employee_Events', ['createdAt']);
  },

  async down(queryInterface) {
    await queryInterface.dropTable('Employee_Events');
  }
};
