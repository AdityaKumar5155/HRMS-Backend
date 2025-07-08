'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Join_Us_Request_Events', 'training_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    });

    await queryInterface.addConstraint('Join_Us_Request_Events', {
      fields: ['training_id'],
      type: 'foreign key',
      name: 'fk_join_us_request_events_training_id',
      references: {
        table: 'Employee_Trainings',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });

    await queryInterface.addColumn('Join_Us_Request_Events', 'onboarding_id', {
      type: Sequelize.INTEGER,
      allowNull: true
    });

    await queryInterface.addConstraint('Join_Us_Request_Events', {
      fields: ['onboarding_id'],
      type: 'foreign key',
      name: 'fk_join_us_request_events_onboarding_id',
      references: {
        table: 'Employee_Onboardings',
        field: 'id'
      },
      onUpdate: 'CASCADE',
      onDelete: 'CASCADE'
    });
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeConstraint('Join_Us_Request_Events', 'fk_join_us_request_events_onboarding_id');
    await queryInterface.removeColumn('Join_Us_Request_Events', 'onboarding_id');

    await queryInterface.removeConstraint('Join_Us_Request_Events', 'fk_join_us_request_events_training_id');
    await queryInterface.removeColumn('Join_Us_Request_Events', 'training_id');
  }
};
