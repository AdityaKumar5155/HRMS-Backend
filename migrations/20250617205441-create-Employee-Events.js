'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable('Employee_Events', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      name: { // Consider renaming to `event_type` for clarity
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
        allowNull: false,
        references: {
          model: 'Employees',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      old_branch_id: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'Branches',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      new_branch_id: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'Branches',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      old_department_id: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'Departments',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      new_department_id: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'Departments',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      old_designation_id: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'Designations',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      new_designation_id: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'Designations',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      old_process_id: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'Processes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      new_process_id: {
        type: Sequelize.STRING,
        allowNull: true,
        references: {
          model: 'Processes',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      effective_from: {
        type: Sequelize.DATEONLY,
        allowNull: true
      },
      createdAt: {
        type: Sequelize.DATE,
        allowNull: false
      },
      updatedAt: {
        type: Sequelize.DATE,
        allowNull: false
      }
    });

    // Indexes
    await queryInterface.addIndex('Employee_Events', ['employee_id']);
    await queryInterface.addIndex('Employee_Events', ['name']);
    await queryInterface.addIndex('Employee_Events', ['createdAt']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('Employee_Events');
  }
};
