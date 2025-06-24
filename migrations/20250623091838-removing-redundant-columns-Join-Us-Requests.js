'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Remove old columns
    await queryInterface.removeColumn('Join_Us_Requests', 'reason');
    await queryInterface.removeColumn('Join_Us_Requests', 'cancelled_at');
    await queryInterface.removeColumn('Join_Us_Requests', 'revoked_at');
    await queryInterface.removeColumn('Join_Us_Requests', 'received_at');
    await queryInterface.removeColumn('Join_Us_Requests', 'onboarded_at');
    await queryInterface.removeColumn('Join_Us_Requests', 'reattempt_requested_at');
    await queryInterface.removeColumn('Join_Us_Requests', 'created_by');
    await queryInterface.removeColumn('Join_Us_Requests', 'cancelled_by');
    await queryInterface.removeColumn('Join_Us_Requests', 'revoked_by');
    await queryInterface.removeColumn('Join_Us_Requests', 'onboarded_by');
    await queryInterface.removeColumn('Join_Us_Requests', 'reattempt_requested_by');

    // Add new columns
    await queryInterface.addColumn('Join_Us_Requests', 'description', {
      type: Sequelize.TEXT,
      allowNull: false
    });

    await queryInterface.addColumn('Join_Us_Requests', 'action_at', {
      type: Sequelize.DATE,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'action_by', {
      type: Sequelize.STRING,
      allowNull: true
    });

    // Add foreign key constraint for action_by
    await queryInterface.addConstraint('Join_Us_Requests', {
      fields: ['action_by'],
      type: 'foreign key',
      name: 'fk_join_us_requests_action_by_employees',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    // Modify ENUM for status
    await queryInterface.changeColumn('Join_Us_Requests', 'status', {
      type: Sequelize.ENUM(
        'PENDING',
        'CANCELLED',
        'RECEIVED',
        'REVOKED',
        'PAYROLL GENERATED',
        'PAYROLL REVISED',
        'TRAINING STARTED',
        'ONBOARDED'
      ),
      allowNull: false,
      defaultValue: 'PENDING'
    });
  },

  async down(queryInterface, Sequelize) {
    // Revert ENUM change
    await queryInterface.changeColumn('Join_Us_Requests', 'status', {
      type: Sequelize.ENUM('PENDING', 'CANCELLED', 'RECEIVED', 'REVOKED', 'ONBOARDED'),
      allowNull: false,
      defaultValue: 'PENDING'
    });

    // Remove new foreign key constraint and columns
    await queryInterface.removeConstraint('Join_Us_Requests', 'fk_join_us_requests_action_by_employees');
    await queryInterface.removeColumn('Join_Us_Requests', 'action_by');
    await queryInterface.removeColumn('Join_Us_Requests', 'action_at');
    await queryInterface.removeColumn('Join_Us_Requests', 'description');

    // Re-add old columns
    await queryInterface.addColumn('Join_Us_Requests', 'reason', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'cancelled_at', {
      type: Sequelize.DATE,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'revoked_at', {
      type: Sequelize.DATE,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'received_at', {
      type: Sequelize.DATE,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'onboarded_at', {
      type: Sequelize.DATE,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'reattempt_requested_at', {
      type: Sequelize.DATE,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'created_by', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'cancelled_by', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'revoked_by', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'onboarded_by', {
      type: Sequelize.STRING,
      allowNull: true
    });

    await queryInterface.addColumn('Join_Us_Requests', 'reattempt_requested_by', {
      type: Sequelize.STRING,
      allowNull: true
    });

    // Re-add all foreign key constraints for the old columns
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
  }
};
