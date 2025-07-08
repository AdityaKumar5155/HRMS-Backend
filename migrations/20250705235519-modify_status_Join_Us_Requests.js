'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.changeColumn("Join_Us_Requests", "status", {
      type: Sequelize.ENUM(
        'PENDING',
        'CANCELLED',
        'RECEIVED',
        'REVOKED',
        'PAYROLL GENERATED',
        'PAYROLL REVISED',
        'TRAINING STARTED',
        'ONBOARDED',
        'JOINED'
      ),
      allowNull: false,
      defaultValue: 'PENDING'
    })
  },

  async down (queryInterface, Sequelize) {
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
  }
};
