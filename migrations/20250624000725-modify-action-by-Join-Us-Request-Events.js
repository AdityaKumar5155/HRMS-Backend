'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.changeColumn('Join_Us_Request_Events', 'action_by', {
      type: Sequelize.STRING,
      allowNull: true
    });
    await queryInterface.changeColumn('Join_Us_Request_Events', 'createdAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
    });
    await queryInterface.changeColumn('Join_Us_Request_Events', 'updatedAt', {
      type: Sequelize.DATE,
      allowNull: false,
      defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.changeColumn('Join_Us_Request_Events', 'updatedAt', {
      type: Sequelize.DATE,
      allowNull: false
    })
    await queryInterface.changeColumn('Join_Us_Request_Events', 'createdAt', {
      type: Sequelize.DATE,
      allowNull: false
    })
    await queryInterface.changeColumn('Join_Us_Request_Events', 'action_by', {
      type: Sequelize.STRING,
      allowNull: false
    });
  }
};
