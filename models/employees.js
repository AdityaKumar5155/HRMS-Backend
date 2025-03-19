'use strict';
const {
  Model
} = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class employees extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.hasMany(models.attendance, { foreignKey : 'employee_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
      this.hasMany(models.leave, { foreignKey : 'employee_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
      this.hasMany(models.payroll, { foreignKey : 'employee_id', onDelete : 'CASCADE', onUpdate : 'CASCADE' } )
      this.belongsTo(models.department, {
        foreignKey: 'department_id',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
      this.belongsTo(models.designation, {
        foreignKey: 'designation_id',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      })
    }
  }
  employees.init({
    employee_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    first_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    last_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
    },
    email: {
      type: DataTypes.STRING(150),
      allowNull: false,
      unique: true
    },
    password_hash: {
      type: DataTypes.STRING(255),
      allowNull: false,
    },
    
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    }
  }, {
    sequelize,
    timestamps: true,
    modelName: 'employees',
  });
  return employees;
};