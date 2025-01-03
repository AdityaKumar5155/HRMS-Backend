'use strict';

/** @type {import('sequelize-cli').Migration} */
'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('managers', [
      { first_name : 'Tejash', last_name : 'Parekh', email : 'tejash.p@firsttracksolution.in', password_hash: '$2a$12$UgGNpMk3y05GffWoJEtkdusDRMLuZavFov1uVMKoWKr10KqGw4ezO', designation : 'CEO'  },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('managers', { first_name : 'Tejash', last_name : 'Parekh', email : 'tejash.p@firsttracksolution.in', password_hash: '$2a$12$UgGNpMk3y05GffWoJEtkdusDRMLuZavFov1uVMKoWKr10KqGw4ezO', designation : 'CEO'  }, {});
  }
};
