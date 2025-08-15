'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');

module.exports = (sequelize, DataTypes) => {
  class Profile_Update_History extends Model {
    static associate(models) {
      this.belongsTo(models.Employees, {
        foreignKey: 'employee_id',
        as: 'employee',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
      this.belongsTo(models.Employees, {
        foreignKey: 'updated_by',
        as: 'updatedBy',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
    }
  }

  Profile_Update_History.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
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
    modelName: 'Profile_Update_History',
    tableName: 'Profile_Update_History',
    indexes: [
      {
        fields: ['employee_id'],
        name: 'idx_profile_update_employee_id'
      }
    ]
  });

  return Profile_Update_History;
};
