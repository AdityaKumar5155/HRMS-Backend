'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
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

    await queryInterface.addColumn('Join_Us_Requests', 'description', {
      type: Sequelize.TEXT,
      allowNull: false
    })
    await queryInterface.addColumn('Join_Us_Requests', 'action_at', {
      type: Sequelize.DATE,
      allowNull: true,
    })

    await queryInterface.addColumn('Join_Us_Requests', 'action_by', {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: 'Employees',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    })

    await queryInterface.changeColumn('Join_Us_Requests', 'status', {
      type: Sequelize.ENUM('PENDING', 'CANCELLED', 'RECEIVED', 'REVOKED', 'PAYROLL GENERATED', 'PAYROLL REVISED', 'TRAINING STARTED', 'ONBOARDED'),
      allowNull: false,
      defaultValue: 'PENDING'
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.changeColumn('Join_Us_Requests', 'status', {
      type: Sequelize.ENUM('PENDING', 'CANCELLED', 'RECEIVED', 'REVOKED', 'ONBOARDED'),
      allowNull: false,
      defaultValue: 'PENDING'
    })
    
    await queryInterface.removeColumn('Join_Us_Requests', 'action_by');
    await queryInterface.removeColumn('Join_Us_Requests', 'action_at');
    await queryInterface.removeColumn('Join_Us_Requests', 'description');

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
      allowNull: true,
      references: {
        model: 'Employees',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
    await queryInterface.addColumn('Join_Us_Requests', 'cancelled_by', {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: 'Employees',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
    await queryInterface.addColumn('Join_Us_Requests', 'revoked_by', {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: 'Employees',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
    await queryInterface.addColumn('Join_Us_Requests', 'onboarded_by', {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: 'Employees',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
    await queryInterface.addColumn('Join_Us_Requests', 'reattempt_requested_by', {
      type: Sequelize.STRING,
      allowNull: true,
      references: {
        model: 'Employees',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  }
};
