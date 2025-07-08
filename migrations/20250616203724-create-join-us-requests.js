'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Step 1: Create Table
    await queryInterface.createTable('Join_Us_Requests', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true
      },
      first_name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      last_name: {
        type: Sequelize.STRING,
        allowNull: true
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false
      },
      mobile: {
        type: Sequelize.STRING,
        allowNull: false
      },
      password: {
        type: Sequelize.STRING,
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('PENDING', 'CANCELLED', 'RECEIVED', 'REVOKED', 'ONBOARDED', 'JOINED'),
        allowNull: false,
        defaultValue: 'PENDING'
      },
      reason: {
        type: Sequelize.STRING,
        allowNull: true
      },
      cancelled_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      revoked_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      received_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      onboarded_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      reattempt_requested_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      created_by: {
        type: Sequelize.STRING,
        allowNull: true
      },
      cancelled_by: {
        type: Sequelize.STRING,
        allowNull: true
      },
      revoked_by: {
        type: Sequelize.STRING,
        allowNull: true
      },
      onboarded_by: {
        type: Sequelize.STRING,
        allowNull: true
      },
      reattempt_requested_by: {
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
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      }
    });

    // Step 2: Add Foreign Key Constraints
    const fkFields = [
      'created_by',
      'cancelled_by',
      'revoked_by',
      'onboarded_by',
      'reattempt_requested_by'
    ];

    for (const field of fkFields) {
      await queryInterface.addConstraint('Join_Us_Requests', {
        fields: [field],
        type: 'foreign key',
        name: `fk_join_us_requests_${field}`,
        references: {
          table: 'Employees',
          field: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      });
    }

    // Step 3: Add Index
    await queryInterface.addIndex('Join_Us_Requests', ['email'], {
      unique: true,
      name: 'join_us_requests_email_unique'
    });
  },

  async down(queryInterface) {
    // Step 1: Remove Index
    await queryInterface.removeIndex('Join_Us_Requests', 'join_us_requests_email_unique');

    // Step 2: Remove Foreign Key Constraints
    const fkFields = [
      'created_by',
      'cancelled_by',
      'revoked_by',
      'onboarded_by',
      'reattempt_requested_by'
    ];

    for (const field of fkFields) {
      await queryInterface.removeConstraint('Join_Us_Requests', `fk_join_us_requests_${field}`);
    }

    // Step 3: Drop Table
    await queryInterface.dropTable('Join_Us_Requests');
  }
};
