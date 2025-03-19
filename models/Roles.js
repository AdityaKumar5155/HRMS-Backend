'use strict';
const {
  Model
} = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Roles extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsToMany(models.Permissions, {through: models.Role_Permissions, foreignKey : 'role_id', otherKey: 'permission_id' , onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
      this.belongsToMany(models.Employees, { through:models.Employee_Roles, foreignKey : 'role_id', otherKey: 'employee_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
    }
  }
  Roles.init({
    role_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    role_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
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
    modelName: 'Roles',
  });

  Roles.beforeCreate(async (role, options) => {
    return sequelize.transaction(async (t) => {
      // Lock the latest announcement row to prevent concurrent modifications
      const lastRole = await Roles.findOne({
        order: [['role_id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "ROLE";
      const initialId = "001";
      let newId = idPrefix + initialId;
  
      if (lastRole) {
        const lastIdNumber = parseInt(lastRole.role_id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      role.role_id = newId;
    });
  });

  return Roles;
};