'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Role_Permissions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.Roles, { foreignKey: 'role_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
      this.belongsTo(models.Permissions, { foreignKey: 'permission_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }
  Role_Permissions.init({
    role_id: {
      type: DataTypes.INTEGER,
      primaryKey: true
    },
    permission_id: {
      type: DataTypes.INTEGER,
      primaryKey: true
    }
  }, {
    sequelize,
    timestamps: false,
    modelName: 'Role_Permissions',
  });
  return Role_Permissions;
};