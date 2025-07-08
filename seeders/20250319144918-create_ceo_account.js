'use strict';

/** @type {import('sequelize-cli').Migration} */

module.exports = {  up: async (queryInterface, Sequelize) => {
    await queryInterface.bulkInsert('Employees', [
      { 
        id: 'EMP100001',
        first_name: 'Tejash',
        last_name: 'Parekh',
        mobile: '9876543210',
        email: 'tejash.p@firsttracksolutiontechnologies.com',
        password: '$2a$12$UgGNpMk3y05GffWoJEtkdusDRMLuZavFov1uVMKoWKr10KqGw4ezO',
        address: '123 Main Street, Saheed Nagar',
        city: 'Bhubaneshwar',
        state: 'Odisha',
        pincode: '751007',
        country: 'India',
        aadhaar: '123456789012',
        aadhaar_doc: 'documents/aadhaar/EMP100001.pdf',
        pan: 'ABCDE1234E',
        pan_doc: 'documents/pan/EMP100001.pdf',
        photo_doc: 'documents/photos/EMP100001.jpg',
        dob: '1990-05-12',
        secondary_education_doc: 'documents/education/secondary/EMP100001.pdf',
        intermediate_education_doc: 'documents/education/intermediate/EMP100001.pdf',
        graduation_doc: 'documents/education/graduation/EMP100001.pdf',
        post_graduation_doc: 'documents/education/post_graduation/EMP100001.pdf',
        passbook_doc: 'documents/bank/EMP100001.pdf',
        experience_doc: 'documents/experience/EMP100001.pdf',
        last_three_month_salary_doc: 'documents/salary/EMP100001.pdf',
        department_id: 'DEPT001',
        designation_id: 'DESIG001',
        process_id: 'PROC001',
        branch_id: 'BR001',
        is_superadmin: true,
        on_leave: false,
        is_active: true,
        checked_in: false,
        in_break: false,
        date_of_joining: '2024-01-01',
        marital_status: 'Married',
        blood_group: 'B+',
        mothers_name: 'Priya Parekh',
        fathers_name: 'Rajesh Parekh',
        parents_guardian_mobile: '9876543210',
        age: 33,
        gender: 'Male',
        qualification: 'Post Graduation',
        landmark: 'Near City Hospital',
        permanent_address_landmark: 'Near Central Park',
        permanent_street_address: '456 Park Avenue, Satellite Area',
        permanent_address_city: 'Ahmedabad',
        permanent_address_state: 'Gujarat',
        permanent_address_country: 'India',
        permanent_address_postal_code: '380015',
        is_permanent_address_same: false
      },
    ], {});
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.bulkDelete('Employees', { id: 'EMP100001' }, {});
  }
};
