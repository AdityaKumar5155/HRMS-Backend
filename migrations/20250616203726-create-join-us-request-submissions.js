'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Join_Us_Request_Submissions', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      join_us_request_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Join_Us_Requests',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      address: {
        type: Sequelize.TEXT,
        allowNull: false
      },
      landmark: {
        type: Sequelize.STRING,
        allowNull: false
      },
      city: {
        type: Sequelize.STRING,
        allowNull: false
      },
      state: {
        type: Sequelize.STRING,
        allowNull: false
      },
      country: {
        type: Sequelize.STRING,
        allowNull: false
      },
      pincode: {
        type: Sequelize.STRING,
        allowNull: false
      },
      mothers_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      fathers_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      age: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      dob: {
        type: Sequelize.DATEONLY,
        allowNull: false
      },
      qualification: {
        type: Sequelize.STRING,
        allowNull: false
      },
      blood_group: {
        type: Sequelize.ENUM(["A+","A-","B+","B-","AB+","AB-","O+","O-"]),
        allowNull: false
      },
      marital_status: {
        type: Sequelize.ENUM(["Single","Married"]),
        allowNull: false
      },
      gender: {
        type: Sequelize.ENUM('Male', 'Female'),
        allowNull: false
      },
      pan: {
        type: Sequelize.STRING,
        allowNull: false
      },
      aadhaar: {
        type: Sequelize.STRING,
        allowNull: false
      },
      permanent_address_landmark: {
        type: Sequelize.STRING,
        allowNull: false
      },
      permanent_street_address: {
        type: Sequelize.STRING,
        allowNull: false
      },
      permanent_address_city: {
        type: Sequelize.STRING,
        allowNull: false
      },
      permanent_address_state: {
        type: Sequelize.STRING,
        allowNull: false
      },
      permanent_address_country: {
        type: Sequelize.STRING,
        allowNull: false
      },
      permanent_address_postal_code: {
        type: Sequelize.STRING,
        allowNull: false
      },
      is_permanent_address_same: {
        type: Sequelize.BOOLEAN,
        allowNull: false
      },
      secondary_education_doc: {
        type: Sequelize.STRING,
        allowNull: false
      },
      intermediate_education_doc: {
        type: Sequelize.STRING,
        allowNull: false
      },
      graduation_doc: {
        type: Sequelize.STRING,
        allowNull: true
      },
      post_graduation_doc: {
        type: Sequelize.STRING,
        allowNull: true
      },
      passbook_doc: {
        type: Sequelize.STRING,
        allowNull: false
      },
      experience_doc: {
        type: Sequelize.STRING,
        allowNull: true
      },
      last_three_month_salary_doc: {
        type: Sequelize.STRING,
        allowNull: true
      },
      photo_doc: {
        type: Sequelize.STRING,
        allowNull: false
      },
      pan_doc: {
        type: Sequelize.STRING,
        allowNull: true
      },
      aadhaar_doc: {
        type: Sequelize.STRING,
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
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
        onUpdate: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Join_Us_Request_Submissions');
  }
};
