'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Employees', [
      { 
        employee_id : 'EMP100001', 
        first_name : 'Tejash', 
        last_name : 'Parekh', 
        mobile : '9876543210' ,
        email : 'tejash.p@firsttracksolution.in', 
        password: '$2a$12$UgGNpMk3y05GffWoJEtkdusDRMLuZavFov1uVMKoWKr10KqGw4ezO', 
        address: 'Odisha',
        city: 'Bhubaneshwar',
        state: 'Odisha', 
        pincode: '751007', 
        country: 'India', 
        aadhaar: '123456789012', 
        pan: 'ABCDE1234E',
        tan: 'XXXXXXXXX',
        qualification: 'Ph.D',
        dob: '1990-05-12',
        department_id: 'DEPT001',
        designation_id: 'DESIG001',
        process_id: 'PROC001',
        branch_id: 'BR001',
        is_superadmin: true,
      },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Employees', { employee_id: 'EMP001' }, {});
  }
};
