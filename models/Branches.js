'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Branches extends Model {
    static associate(models) {
      this.belongsTo(models.Employee, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Designation, { foreignKey: 'designation_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Process, { foreignKey: 'process_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Branches.init({
    branch_id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    branch_name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    branch_address: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    branch_pincode: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    branch_city: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    branch_state: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    branch_country: {
      type: DataTypes.TEXT,
      allowNull: false,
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
    modelName: 'Branches',
  });

  // Auto-generate `Department_id` before creation
  Branches.beforeCreate(async (department, options) => {
    const lastDepartment = await Branches.findOne({
      order: [['branch_id', 'DESC']], // Get the last inserted Department
    });

    const idPrefix = "BR";
    const initialId = "001";

    let firstId = idPrefix+initialId; // Default first ID

    if (lastDepartment) {
      const lastIdNumber = parseInt(lastDepartment.department_id.substring(1)); // Extract numeric part
      const nextIdNumber = lastIdNumber + 1;
      firstId = `${idPrefix}${nextIdNumber.toString().padStart(initialId.length, '0')}`; // Format to A001, A002...
    }

    department.department_id = firstId; // Assign new ID
  });

  return Branches;
};
