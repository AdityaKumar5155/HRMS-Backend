'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('Batch_Breaks', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
      },
      name: {
        type: Sequelize.STRING(100),
        allowNull: false,
      },
      start: {
        type: Sequelize.TIME,
        allowNull: false,
      },
      end: {
        type: Sequelize.TIME,
        allowNull: false,
      },
      batch_id: {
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

    // Add foreign key constraint for batch_id
    await queryInterface.addConstraint('Batch_Breaks', {
      fields: ['batch_id'],
      type: 'foreign key',
      name: 'fk_batch_breaks_batch_id',
      references: {
        table: 'Batches',
        field: 'id',
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE',
    });

    // Add composite unique constraint for batch_id + name
    await queryInterface.addConstraint('Batch_Breaks', {
      fields: ['batch_id', 'name'],
      type: 'unique',
      name: 'unique_batch_break_name',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('Batch_Breaks');
  }
};
