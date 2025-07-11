'use strict';
const { Model } = require('sequelize');

module.exports = (sequelize, DataTypes) => {
  class Profile_Update_Components extends Model {
    static associate(models) {
      this.belongsTo(models.Profile_Update_History, {
        foreignKey: 'history_id',
        as: 'history',
        onDelete: 'CASCADE',
        onUpdate: 'CASCADE'
      });
    }
  }

  Profile_Update_Components.init({
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true
    },
    history_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'Profile_Update_Histories', // Use correct table name
        key: 'id'
      },
      onDelete: 'CASCADE',
      onUpdate: 'CASCADE'
    },
    name: {
      type: DataTypes.STRING,
      allowNull: false
    },
    old_value: {
      type: DataTypes.TEXT,
      allowNull: true
    },
    new_value: {
      type: DataTypes.TEXT,
      allowNull: true
    }
  }, {
    sequelize,
    modelName: 'Profile_Update_Components',
    timestamps: true,
    indexes: [
      {
        fields: ['history_id'],
        name: 'idx_profile_component_history_id'
      }
    ]
  });

  return Profile_Update_Components;
};
