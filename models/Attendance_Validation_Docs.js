'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class Attendance_Validation_Docs extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.Attendance_Events, { foreignKey : 'attendance_event_id' , onDelete : 'CASCADE', onUpdate: 'CASCADE' } )
    }
  }
  Attendance_Validation_Docs.init({
    id : {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    validation_doc: {
      type: DataTypes.STRING,
      allowNull: false,
    }
  }, {
    sequelize,
    timestamps: false,
    modelName: 'Attendance_Validation_Docs',
  });

  return Attendance_Validation_Docs;
};