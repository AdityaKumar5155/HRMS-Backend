'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      await queryInterface.createTable('Employee_Trainings', {
        id: {
          type: Sequelize.INTEGER,
          primaryKey: true,
          autoIncrement: true,
        },
        start_date: {
          type: Sequelize.DATEONLY,
          allowNull: false
        },
        end_date: {
          type: Sequelize.DATEONLY,
          allowNull: false
        },
        branch_id: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        department_id: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        designation_id: {
          type: Sequelize.STRING(255),
          allowNull: false,
        },
        process_id: {
          type: Sequelize.STRING(255),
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
        remarks: {
          type: Sequelize.STRING(255),
          allowNull: false
        },
        trainer_id: {
          type: Sequelize.STRING,
          allowNull: false
        },
        join_us_request_id: {
          type: Sequelize.INTEGER,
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
      }, { transaction });

      await queryInterface.addConstraint('Employee_Trainings', {
        fields: ['trainer_id'],
        type: 'foreign key',
        name: 'fk_employee_trainings_trainer_id',
        references: {
          table: 'Employees',
          field: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      }, { transaction });

      await queryInterface.addConstraint('Employee_Trainings', {
        fields: ['join_us_request_id'],
        type: 'foreign key',
        name: 'fk_employee_trainings_join_us_request_id',
        references: {
          table: 'Join_Us_Requests',
          field: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      }, { transaction });

      await queryInterface.addConstraint('Employee_Trainings', {
        fields: ['branch_id'],
        type: 'foreign key',
        name: 'fk_employee_trainings_branch_id',
        references: {
          table: 'Branches',
          field: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      }, { transaction });

      await queryInterface.addConstraint('Employee_Trainings', {
        fields: ['department_id'],
        type: 'foreign key',
        name: 'fk_employee_trainings_department_id',
        references: {
          table: 'Departments',
          field: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      }, { transaction });

      await queryInterface.addConstraint('Employee_Trainings', {
        fields: ['designation_id'],
        type: 'foreign key',
        name: 'fk_employee_trainings_designation_id',
        references: {
          table: 'Designations',
          field: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      }, { transaction });

      await queryInterface.addConstraint('Employee_Trainings', {
        fields: ['process_id'],
        type: 'foreign key',
        name: 'fk_employee_trainings_process_id',
        references: {
          table: 'Processes',
          field: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })

      await queryInterface.addConstraint('Employee_Trainings', {
        fields: ['shift_id'],
        type: 'foreign key',
        name: 'fk_employee_trainings_shift_id',
        references: {
          table: 'Shifts',
          field: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      }, { transaction });

      await queryInterface.addConstraint('Employee_Trainings', {
        fields: ['batch_id'],
        type: 'foreign key',
        name: 'fk_employee_trainings_batch_id',
        references: {
          table: 'Batches',
          field: 'id'
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })

      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Employee_Trainings');
  }
};
