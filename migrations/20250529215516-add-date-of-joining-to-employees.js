'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Step 1: Add the column as nullable
    await queryInterface.addColumn('Employees', 'date_of_joining', {
      type: Sequelize.DATEONLY,
      allowNull: true,
    });

    // Step 2: Update existing records with current date
    await queryInterface.sequelize.query(`
      UPDATE Employees 
      SET date_of_joining = CURDATE() 
      WHERE date_of_joining IS NULL
    `, { raw: true });

    // Step 3: Alter column to be non-nullable
    await queryInterface.changeColumn('Employees', 'date_of_joining', {
      type: Sequelize.DATEONLY,
      allowNull: false,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Employees', 'date_of_joining');
  }
};
