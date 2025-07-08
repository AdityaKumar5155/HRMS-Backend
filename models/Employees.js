'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {  class Employees extends Model {
    static associate(models) {
      this.belongsTo(models.Departments, { foreignKey: 'department_id' , onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Designations, { foreignKey: 'designation_id' ,onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Processes, { foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Branches, { foreignKey: 'branch_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Announcements, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsToMany(models.Roles, { foreignKey: 'employee_id', otherKey: 'role_id', through: models.Employee_Roles, onDelete: 'CASCADE', onUpdate: 'CASCADE '})
      this.belongsTo(models.Payrolls, { foreignKey: 'payroll_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' })
      this.belongsTo(models.Shifts, { foreignKey: 'shift_id', onDelete: 'NO ACTION', onUpdate: 'NO ACTION' });
      this.belongsTo(models.Batches, { foreignKey: 'batch_id', onDelete: 'NO ACTION', onUpdate: 'NO ACTION' });
      this.hasMany(models.Attendances, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

      // Leave Management Associations
      this.hasMany(models.Leave_Applications, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Leave_Balances, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.hasMany(models.Leave_History, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });

      this.hasMany(models.Join_Us_Requests, { foreignKey: 'action_by', as: "JoinUsRequestsActedOn", onDelete: 'CASCADE', onUpdate: 'CASCADE' });

      this.hasMany(models.Join_Us_Request_Events, { foreignKey: 'employee_id',  as:"JoinUsRequestEvents", onDelete: 'CASCADE', onUpdate: 'CASCADE' });

      this.hasMany(models.Employee_Events, { foreignKey: 'employee_id', as: "Events" ,onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Employees.init({
    id: {
      type: DataTypes.STRING,
      primaryKey: true
    },
    first_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    last_name: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    mobile: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true
    },
    mothers_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    fathers_name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    guardian_name: {
      type: DataTypes.STRING,
      allowNull: true
    },
    guardian_relation: {
      type: DataTypes.ENUM(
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
    },
    parents_guardian_mobile: {
      type: DataTypes.STRING,
      allowNull: false
    },
    age: {
      type: DataTypes.INTEGER,
      allowNull: false
    },
    gender: {
      type: DataTypes.ENUM('male', 'female'),
      allowNull: false
    },
    qualification: {
      type: DataTypes.STRING,
      allowNull: false
    },
    landmark: {
        type: DataTypes.STRING,
        allowNull: false
    },
    address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    city: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    state: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    pincode: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    country: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    permanent_address_landmark: {
        type: DataTypes.STRING,
        allowNull: false
    },
    permanent_street_address: {
        type: DataTypes.STRING,
        allowNull: false
    },
    permanent_address_city: {
        type: DataTypes.STRING,
        allowNull: false
    },
    permanent_address_state: {
        type: DataTypes.STRING,
        allowNull: false
    },
    permanent_address_country:{
        type: DataTypes.STRING,
        allowNull: false
    },
    permanent_address_postal_code:{
        type: DataTypes.STRING,
        allowNull: false
    },
    is_permanent_address_same: {
        type: DataTypes.BOOLEAN,
        allowNull: false
    },
    aadhaar: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    aadhaar_doc: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    pan: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    pan_doc: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    photo_doc: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    dob: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    blood_group: {
      type: DataTypes.ENUM(["A+","A-","B+","B-","AB+","AB-","O+","O-"]),
      allowNull: false
    },
    marital_status: {
      type: DataTypes.ENUM(["Single","Married"]),
      allowNull: false
    },
    secondary_education_doc : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    intermediate_education_doc: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    graduation_doc : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    post_graduation_doc : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    passbook_doc : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    experience_doc : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    last_three_month_salary_doc : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    is_superadmin : {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    on_leave: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
    checked_in: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    in_break: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    },
    date_of_joining: {
      type: DataTypes.DATEONLY,
      allowNull: false
    },
    probation_ends_at: {
      type: DataTypes.DATEONLY,
      allowNull: true
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false
    },
    createdAt: {
      type: DataTypes.DATE,
      allowNull: false,
      get() {
        return UTCtoIST(this.getDataValue('createdAt'));
      }
    },
    updatedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      get() {
        return UTCtoIST(this.getDataValue('updatedAt'));
      }
    }
  }, {
    sequelize,
    timestamps: true,
    modelName: 'Employees',
  });

  Employees.buildSearchCondition = (searchText) => {
    const { Op, fn, col, where } = sequelize.Sequelize;

    if (!searchText) return {};

    return isNaN(searchText)
      ? where(
          fn('concat', col('first_name'), ' ', col('last_name')),
          {
            [Op.like]: `%${searchText}%`
          }
        )
      : { id: searchText };
  };

  // Auto-generate `Department_id` before creation
  Employees.beforeCreate(async (employee, options) => {
    return sequelize.transaction(async (t) => {
      // Lock the latest announcement row to prevent concurrent modifications
      const lastEmployee = await Employees.findOne({
        order: [['id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "EMP";
      const initialId = "100001";
      let newId = idPrefix + initialId;
  
      if (lastEmployee) {
        const lastIdNumber = parseInt(lastEmployee.id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      employee.id = newId;
    });
  });

  return Employees;
};
