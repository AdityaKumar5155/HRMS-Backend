'use strict';
const {
  Model
} = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Attendance_Events extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.Attendances, { foreignKey : 'attendance_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } );
      this.hasOne(models.Attendance_Validation_Docs, { foreignKey: 'attendance_event_id', onDelete : 'CASCADE', onUpdate: 'CASCADE' } );
    }
  }
  Attendance_Events.init({
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    event_name: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    event_type: {
        type: DataTypes.STRING(100),
        allowNull: false
    },
    created_at_formatted_ist: {
      type: DataTypes.VIRTUAL,
      get() {
        return UTCtoIST(this.getDataValue('createdAt'));
      }
    },
    updated_at_formatted_ist: {
      type: DataTypes.VIRTUAL,
      get() {
        return UTCtoIST(this.getDataValue('updatedAt'));
      }
    }
  }, {
    sequelize,
    timestamps: true,
    modelName: 'Attendance_Events',
  });
  return Attendance_Events;
};