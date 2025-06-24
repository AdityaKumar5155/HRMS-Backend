'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const columnsToAdd = {
        mothers_name: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        fathers_name: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        age: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
        gender: {
          type: Sequelize.ENUM('Male', 'Female'),
          allowNull: false,
          defaultValue: 'Male'
        },
        qualification: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        landmark: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        permanent_address_landmark: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        permanent_street_address: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        permanent_address_city: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        permanent_address_state: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        permanent_address_country: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        permanent_address_postal_code: { type: Sequelize.STRING, allowNull: false, defaultValue: '' },
        is_permanent_address_same: { type: Sequelize.BOOLEAN, allowNull: false, defaultValue: false },
        probation_ends_at: {
          type: Sequelize.DATEONLY,
          allowNull: true
        },
        blood_group: {
          type: Sequelize.ENUM('A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'),
          allowNull: false,
          defaultValue: 'B+'
        },
        marital_status: {
          type: Sequelize.ENUM('Single', 'Married'),
          allowNull: false,
          defaultValue: 'Single'
        }
      };

      for (const [columnName, columnDefinition] of Object.entries(columnsToAdd)) {
        await queryInterface.addColumn('Employees', columnName, columnDefinition, { transaction });
      }

      await queryInterface.removeColumn('Employees', 'qualification_id', { transaction });
      await queryInterface.removeColumn('Employees', 'tan', { transaction });
      await queryInterface.removeColumn('Employees', 'tan_doc', { transaction });

      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  },

  async down(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();
    try {
      const columnsToRemove = [
        'mothers_name', 'fathers_name', 'age', 'gender', 'qualification',
        'landmark', 'permanent_address_landmark', 'permanent_street_address',
        'permanent_address_city', 'permanent_address_state', 'permanent_address_country',
        'permanent_address_postal_code', 'is_permanent_address_same', 'probation_ends_at',
        'blood_group', 'marital_status'
      ];

      for (const column of columnsToRemove) {
        await queryInterface.removeColumn('Employees', column, { transaction });
      }

      await queryInterface.addColumn('Employees', 'qualification_id', {
        type: Sequelize.INTEGER,
        references: { model: 'Qualifications', key: 'id' },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL',
        allowNull: true
      }, { transaction });

      await queryInterface.addColumn('Employees', 'tan', {
        type: Sequelize.STRING,
        allowNull: true
      }, { transaction });

      await queryInterface.addColumn('Employees', 'tan_doc', {
        type: Sequelize.STRING,
        allowNull: true
      }, { transaction });


      await transaction.commit();
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  }
};
