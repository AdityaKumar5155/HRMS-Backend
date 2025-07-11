'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Profile_Update_Components', {
      id: {
        type: Sequelize.INTEGER,
        primaryKey: true,
        autoIncrement: true,
        allowNull: false
      },
      history_id: {
        type: Sequelize.INTEGER,
        allowNull: false
      },
      name: {
        type: Sequelize.STRING,
        allowNull: false
      },
      old_value: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      new_value: {
        type: Sequelize.TEXT,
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
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Add named foreign key constraint
    await queryInterface.addConstraint('Profile_Update_Components', {
      fields: ['history_id'],
      type: 'foreign key',
      name: 'fk_profile_component_history_id',
      references: {
        table: 'Profile_Update_History',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });

    // Add named index on history_id
    await queryInterface.addIndex('Profile_Update_Components', ['history_id'], {
      name: 'idx_profile_component_history_id'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Profile_Update_Components');
  }
};
