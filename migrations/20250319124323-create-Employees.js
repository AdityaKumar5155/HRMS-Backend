'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Employees', {
      employee_id: {
        type: Sequelize.STRING,
        primaryKey: true,
        allowNull: false,
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      mobile: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false,
        unique: true
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: false,
      },
      city: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      state: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      pincode: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      country: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      aadhaar: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      aadhaar_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      pan: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      pan_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      tan: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      tan_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      photo_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      qualification_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Qualifications',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      dob: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      secondary_education_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      intermediate_education_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      graduation_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      post_graduation_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      passbook_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      experience_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      last_three_month_salary_doc_url: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      department_id: {
        type: Sequelize.STRING,
        references: {
          model: 'Departments',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      designation_id: {
        type: Sequelize.STRING,
        references: {
          model: 'Designations',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      process_id: {
        type: Sequelize.STRING,
        references: {
          model: 'Processes',
          key: 'id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      branch_id: {
        type: Sequelize.STRING,
        references: {
          model: 'Branches',
          key: 'branch_id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      },
      payroll_id: {
        type: Sequelize.INTEGER,
        references: {
          model: 'Payrolls',
          key: 'payroll_id',
        },
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE',
      },
      is_superadmin: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      on_leave: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
      is_active: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
      },
      password: {
        type: Sequelize.STRING,
        allowNull: false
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
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Employees');
  }
};

