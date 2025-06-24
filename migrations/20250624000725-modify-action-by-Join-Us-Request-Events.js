'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Make action_by nullable
    await queryInterface.changeColumn('Join_Us_Request_Events', 'action_by', {
      type: Sequelize.STRING,
      allowNull: true
    });

    // Set default for createdAt
    await queryInterface.changeColumn('Join_Us_Request_Events', 'createdAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    });

    // Set default and auto-update for updatedAt
    await queryInterface.changeColumn('Join_Us_Request_Events', 'updatedAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
    });
  },

  async down(queryInterface, Sequelize) {
    // Revert updatedAt
    await queryInterface.changeColumn('Join_Us_Request_Events', 'updatedAt', {
      type: Sequelize.DATE,
      allowNull: false
    });

    // Revert createdAt
    await queryInterface.changeColumn('Join_Us_Request_Events', 'createdAt', {
      type: Sequelize.DATE,
      allowNull: false
    });

    // Make action_by non-nullable again
    await queryInterface.changeColumn('Join_Us_Request_Events', 'action_by', {
      type: Sequelize.STRING,
      allowNull: false
    });
  }
};
