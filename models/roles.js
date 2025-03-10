'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class roles extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsToMany(models.permissions, {through: models.role_permissions, foreignKey : 'role_id', otherKey: 'permission_id' , onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
      this.belongsToMany(models.managers, { through:models.manager_role, foreignKey : 'role_id', otherKey: 'manager_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
    }
  }
  roles.init({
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
      defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
    },
    updatedAt: {
      type: DataTypes.DATE,
      defaultValue: sequelize.literal('CURRENT_TIMESTAMP'),
      onUpdate: 'CURRENT_TIMESTAMP'
    },
  }, {
    sequelize,
    modelName: 'roles',
  });
  return roles;
};