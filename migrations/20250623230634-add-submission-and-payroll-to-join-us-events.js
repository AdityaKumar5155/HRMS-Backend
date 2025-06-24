'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Join_Us_Request_Events', 'submission_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    });

    await queryInterface.addConstraint('Join_Us_Request_Events', {
      fields: ['submission_id'],
      type: 'foreign key',
      name: 'fk_join_us_request_events_submission_id',
      references: {
        table: 'Join_Us_Request_Submissions',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addColumn('Join_Us_Request_Events', 'payroll_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    });

    await queryInterface.addConstraint('Join_Us_Request_Events', {
      fields: ['payroll_id'],
      type: 'foreign key',
      name: 'fk_join_us_request_events_payroll_id',
      references: {
        table: 'Join_Us_Payroll_Structures',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeConstraint('Join_Us_Request_Events', 'fk_join_us_request_events_submission_id');
    await queryInterface.removeColumn('Join_Us_Request_Events', 'submission_id');

    await queryInterface.removeConstraint('Join_Us_Request_Events', 'fk_join_us_request_events_payroll_id');
    await queryInterface.removeColumn('Join_Us_Request_Events', 'payroll_id');
  }
};
