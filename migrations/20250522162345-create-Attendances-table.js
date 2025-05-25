'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.createTable('Attendances', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      employee_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'Employees',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      shift_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Shifts',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      batch_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Batches',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      department_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'Departments',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      process_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'Processes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      branch_id: {
        type: Sequelize.STRING,
        allowNull: false,
        references: {
          model: 'Branches',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      total_checked_in_time: {
        type: Sequelize.TIME,
        allowNull: true
      },
      work_time: {
        type: Sequelize.TIME,
        allowNull: true
      },
      alloted_work_time: {
        type: Sequelize.TIME,
        allowNull: false
      },
      alloted_offical_break_time: {
        type: Sequelize.TIME,
        allowNull: false
      },
      official_break_time: {
        type: Sequelize.TIME,
        allowNull: true
      },
      alloted_personal_break_time: {
        type: Sequelize.TIME,
        allowNull: false
      },
      personal_break_time: {
        type: Sequelize.TIME,
        allowNull: true
      },
      total_break_time: {
        type: Sequelize.TIME,
        allowNull: true
      },
      is_working: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false
      },
      on_break: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      checked_out: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      is_present: {
        type: Sequelize.BOOLEAN,
        defaultValue: true,
        allowNull: false
      },
      is_halftime: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      is_absent: {
        type: Sequelize.BOOLEAN,
        defaultValue: false,
        allowNull: false
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.dropTable('Attendances');
  }
};
