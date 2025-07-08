'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Join_Us_Request_Submissions extends Model {
    static associate(models) {
      this.belongsTo(models.Join_Us_Requests, {
        foreignKey: 'join_us_request_id',
        as: 'Request',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
    }
  }

  Join_Us_Request_Submissions.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    address: {
        type: DataTypes.TEXT,
        allowNull: false
    },
    landmark: {
        type: DataTypes.STRING,
        allowNull: false
    },
    city: {
        type: DataTypes.STRING,
        allowNull: false
    },
    state: {
        type: DataTypes.STRING,
        allowNull: false
    },
    country: {
        type: DataTypes.STRING,
        allowNull: false
    },
    pincode: {
        type: DataTypes.STRING,
        allowNull: false
    },
    mothers_name:{
        type: DataTypes.STRING,
        allowNull: false
    },
    fathers_name:{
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
    dob: {
      type: DataTypes.DATEONLY,
      allowNull: false,
    },
    qualification: {
      type: DataTypes.STRING,
      allowNull: false
    },
    blood_group: {
      type: DataTypes.ENUM(["A+","A-","B+","B-","AB+","AB-","O+","O-"]),
      allowNull: false
    },
    marital_status: {
      type: DataTypes.ENUM(["Single","Married"]),
      allowNull: false
    },
    gender: {
      type: DataTypes.ENUM('male', 'female'),
      allowNull: false
    },
    pan: {
      type: DataTypes.STRING,
      allowNull: false
    },
    aadhaar: {
      type: DataTypes.STRING,
      allowNull: false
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
    secondary_education_doc: {
      type: DataTypes.STRING,
      allowNull: false
    },
    intermediate_education_doc: {
      type: DataTypes.STRING,
      allowNull: false
    },
    graduation_doc: {
      type: DataTypes.STRING,
      allowNull: true
    },
    post_graduation_doc : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    passbook_doc : {
      type: DataTypes.STRING,
      allowNull: false,
    },
    experience_doc : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    last_three_month_salary_doc : {
      type: DataTypes.STRING,
      allowNull: true,
    },
    photo_doc: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    pan_doc: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    aadhaar_doc: {
      type: DataTypes.STRING,
      allowNull: true,
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true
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
    modelName: 'Join_Us_Request_Submissions',
  });

  return Join_Us_Request_Submissions;
};
