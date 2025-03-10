'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class managers extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsToMany(models.roles, { through: models.manager_role , foreignKey : 'manager_id', otherKey: 'role_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
      this.hasMany(models.leave, { foreignKey : 'manager_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
      this.hasMany(models.announcement, { foreignKey : 'manager_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
      this.hasMany(models.payroll, { foreignKey : 'manager_id', onDelete : 'CASCADE'})
    }
  }
  managers.init({
    manager_id: {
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
    designation: {
      type: DataTypes.STRING(100),
    },
    department: {
      type: DataTypes.STRING(100),
    },
    is_active: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    createdAt: {
      type: DataTypes.DATE,
      defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
      onUpdate: 'CURRENT_TIMESTAMP'
    }
  }, {
    sequelize,
    modelName: 'managers',
  });
  return managers;
};