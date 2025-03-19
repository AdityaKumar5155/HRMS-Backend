'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Permissions extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsToMany(models.Roles, {through: models.Role_Permissions, foreignKey : 'permission_id', otherKey: 'role_id' , onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
    }
  }
  Permissions.init({
    permission_id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    permission_name: {
      type: DataTypes.STRING(100),
      allowNull: false,
      unique: true
    }
  }, {
    sequelize,
    timestamps: false,
    modelName: 'Permissions',
  });

  return Permissions;
};