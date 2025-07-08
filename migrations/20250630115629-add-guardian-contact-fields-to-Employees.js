'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    await queryInterface.addColumn("Employees", "guardian_name", {
      type: Sequelize.STRING,
      allowNull: true
    })
    await queryInterface.addColumn("Employees", "guardian_relation", {
      type: Sequelize.ENUM(
          "Brother",
          "Sister",
          "Son",
          "Daughter",
          "Grandfather",
          "Grandmother",
          "Uncle",
          "Aunt",
          "Cousin",
          "Nephew",
          "Niece",
          "Father-in-law",
          "Mother-in-law",
          "Brother-in-law",
          "Sister-in-law",
          "Son-in-law",
          "Daughter-in-law",
          "Spouse",
          "Husband",
          "Wife",
          "Stepfather",
          "Stepmother",
          "Stepbrother",
          "Stepsister",
          "Guardian",
          "Other"
      ),
      allowNull: true
    })
    await queryInterface.addColumn("Employees", "parents_guardian_mobile", {
      type: Sequelize.STRING,
      allowNull: false
    })

    await queryInterface.addColumn("Join_Us_Request_Submissions", "guardian_name", {
      type: Sequelize.STRING,
      allowNull: true
    })
    await queryInterface.addColumn("Join_Us_Request_Submissions", "guardian_relation", {
      type: Sequelize.ENUM(
          "Brother",
          "Sister",
          "Son",
          "Daughter",
          "Grandfather",
          "Grandmother",
          "Uncle",
          "Aunt",
          "Cousin",
          "Nephew",
          "Niece",
          "Father-in-law",
          "Mother-in-law",
          "Brother-in-law",
          "Sister-in-law",
          "Son-in-law",
          "Daughter-in-law",
          "Spouse",
          "Husband",
          "Wife",
          "Stepfather",
          "Stepmother",
          "Stepbrother",
          "Stepsister",
          "Guardian",
          "Other"
      ),
      allowNull: true
    })
    await queryInterface.addColumn("Join_Us_Request_Submissions", "parents_guardian_mobile", {
      type: Sequelize.STRING,
      allowNull: false
    })
  },

  async down (queryInterface, Sequelize) {
    await queryInterface.removeColumn("Employees", "guardian_name")
    await queryInterface.removeColumn("Employees", "guardian_relation")
    await queryInterface.removeColumn("Employees", "parents_guardian_mobile")
    await queryInterface.removeColumn("Join_Us_Request_Submissions", "guardian_name")
    await queryInterface.removeColumn("Join_Us_Request_Submissions", "guardian_relation")
    await queryInterface.removeColumn("Join_Us_Request_Submissions", "parents_guardian_mobile")
  }
};
