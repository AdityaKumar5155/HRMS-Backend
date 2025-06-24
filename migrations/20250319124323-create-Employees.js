'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Employees', {
      id: {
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
        unique: true,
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
      aadhaar_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      pan: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      pan_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      tan: {
        type: Sequelize.STRING,
        allowNull: false,
      },
      tan_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      photo_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      qualification_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
      },
      dob: {
        type: Sequelize.DATEONLY,
        allowNull: false,
      },
      secondary_education_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      intermediate_education_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      graduation_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      post_graduation_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      passbook_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      experience_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      last_three_month_salary_doc: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      department_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      designation_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      process_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      branch_id: {
        type: Sequelize.STRING,
        allowNull: true,
      },
      payroll_id: {
        type: Sequelize.INTEGER,
        allowNull: true,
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

    // Foreign Key Constraints
    await queryInterface.addConstraint('Employees', {
      fields: ['qualification_id'],
      type: 'foreign key',
      name: 'fk_employees_qualification_id',
      references: {
        table: 'Qualifications',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Employees', {
      fields: ['department_id'],
      type: 'foreign key',
      name: 'fk_employees_department_id',
      references: {
        table: 'Departments',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Employees', {
      fields: ['designation_id'],
      type: 'foreign key',
      name: 'fk_employees_designation_id',
      references: {
        table: 'Designations',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Employees', {
      fields: ['process_id'],
      type: 'foreign key',
      name: 'fk_employees_process_id',
      references: {
        table: 'Processes',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Employees', {
      fields: ['branch_id'],
      type: 'foreign key',
      name: 'fk_employees_branch_id',
      references: {
        table: 'Branches',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    await queryInterface.addConstraint('Employees', {
      fields: ['payroll_id'],
      type: 'foreign key',
      name: 'fk_employees_payroll_id',
      references: {
        table: 'Payrolls',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Employees');
  },
};
