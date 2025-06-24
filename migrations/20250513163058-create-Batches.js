'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Batches', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      shift_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
      },
      createdAt: {
        type: 'TIMESTAMP',
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP'),
      },
      updatedAt: {
        type: 'TIMESTAMP',
        allowNull: false,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP'),
      },
    });

    // Add foreign key constraint for shift_id
    await queryInterface.addConstraint('Batches', {
      fields: ['shift_id'],
      type: 'foreign key',
      name: 'fk_batches_shift_id',
      references: {
        table: 'Shifts',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    // Add composite unique constraint for shift_id + name
    await queryInterface.addConstraint('Batches', {
      fields: ['shift_id', 'name'],
      type: 'unique',
      name: 'unique_shift_batch_name',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Batches');
  }
};
