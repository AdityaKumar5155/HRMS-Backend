'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn('Join_Us_Requests', 'interviewer_id' ,{
      type: Sequelize.STRING,
      allowNull: false,
    })
    await queryInterface.addColumn('Join_Us_Requests', 'approver_id', {
      type: Sequelize.STRING,
      allowNull: false
    })
    await queryInterface.addColumn('Join_Us_Requests', 'referral_type', {
      type: Sequelize.ENUM('EMPLOYEE', 'VENDOR'),
      allowNull: true
    })
    await queryInterface.addColumn('Join_Us_Requests', 'referrer', {
      type: Sequelize.STRING,
      allowNull: true
    })

    await queryInterface.addConstraint('Join_Us_Requests', {
      fields: ['interviewer_id'],
      type: 'foreign key',
      name: 'fk_join_us_requests_interviewer_id',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
    await queryInterface.addConstraint('Join_Us_Requests', {
      fields: ['approver_id'],
      type: 'foreign key',
      name: 'fk_join_us_requests_approver_id',
      references: {
        table: 'Employees',
        field: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    });
  },


  async down (queryInterface, Sequelize) {
    await queryInterface.removeConstraint('Join_Us_Requests', 'fk_join_us_requests_approver_id');
    await queryInterface.removeConstraint('Join_Us_Requests', 'fk_join_us_requests_interviewer_id');

    await queryInterface.removeColumn('Join_Us_Requests', 'referrer');
    await queryInterface.removeColumn('Join_Us_Requests', 'referral_type');
    await queryInterface.removeColumn('Join_Us_Requests', 'approver_id');
    await queryInterface.removeColumn('Join_Us_Requests', 'interviewer_id');
  }
};