'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // 1. Add the column as nullable first to avoid breaking existing records
    await queryInterface.addColumn('Employees', 'date_of_joining', {
      type: Sequelize.DATEONLY,
      allowNull: true,
    });

    // 2. Set current date for existing records
    await queryInterface.sequelize.query(`
      UPDATE Employees SET date_of_joining = CURDATE() WHERE date_of_joining IS NULL
    `);

    // 3. Alter the column to make it non-nullable
    await queryInterface.changeColumn('Employees', 'date_of_joining', {
      type: Sequelize.DATEONLY,
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Employees', 'date_of_joining');
  }
};
