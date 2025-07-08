'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Step 1: Create table without foreign keys
    await queryInterface.createTable('Employee_Onboardings', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      join_us_request_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      branch_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      department_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      designation_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      process_id: {
        type: Sequelize.STRING,
        allowNull: false
      },
      shift_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      batch_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      date_of_joining: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      probation_period: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      remarks: {
        type: Sequelize.STRING(255),
        allowNull: false
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true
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

    // Step 2: Add foreign key constraints separately with names
    await queryInterface.addConstraint('Employee_Onboardings', {
      fields: ['join_us_request_id'],
      type: 'foreign key',
      name: 'fk_employee_onboardings_join_us_request_id',
      references: {
        table: 'Join_Us_Requests',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addConstraint('Employee_Onboardings', {
      fields: ['branch_id'],
      type: 'foreign key',
      name: 'fk_employee_onboardings_branch_id',
      references: {
        table: 'Branches',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addConstraint('Employee_Onboardings', {
      fields: ['department_id'],
      type: 'foreign key',
      name: 'fk_employee_onboardings_department_id',
      references: {
        table: 'Departments',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addConstraint('Employee_Onboardings', {
      fields: ['designation_id'],
      type: 'foreign key',
      name: 'fk_employee_onboardings_designation_id',
      references: {
        table: 'Designations',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addConstraint('Employee_Onboardings', {
      fields: ['process_id'],
      type: 'foreign key',
      name: 'fk_employee_onboardings_process_id',
      references: {
        table: 'Processes',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addConstraint('Employee_Onboardings', {
      fields: ['shift_id'],
      type: 'foreign key',
      name: 'fk_employee_onboardings_shift_id',
      references: {
        table: 'Shifts',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    await queryInterface.addConstraint('Employee_Onboardings', {
      fields: ['batch_id'],
      type: 'foreign key',
      name: 'fk_employee_onboardings_batch_id',
      references: {
        table: 'Batches',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Employee_Onboardings');
  }
};
