'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Join_Us_Request_Events', 'submission_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Join_Us_Request_Submissions',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    })

    await queryInterface.addColumn('Join_Us_Request_Events', 'payroll_id', {
      type: Sequelize.INTEGER,
      allowNull: true,
      references: {
        model: 'Join_Us_Payroll_Structures',
        key: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    })
  },
  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn('Join_Us_Request_Events', 'submission_id')
    await queryInterface.removeColumn('Join_Us_Request_Events', 'payroll_id')
  }
};
