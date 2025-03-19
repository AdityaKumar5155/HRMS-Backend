'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Announcements extends Model {
    static associate(models) {
      this.belongsTo(models.Employees, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
    }
  }

  Announcements.init({
    announcement_id: {
      type: DataTypes.STRING,
      primaryKey: true,
      allowNull: false,
    },
    manager_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    title: {
      type: DataTypes.STRING(200),
      allowNull: false,
    },
    message: {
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
    modelName: 'Announcements',
  });

  // Auto-generate `announcement_id` before creation
  Announcements.beforeCreate(async (announcement, options) => {
    return sequelize.transaction(async (t) => {
      // Lock the latest announcement row to prevent concurrent modifications
      const lastAnnouncement = await Announcements.findOne({
        order: [['announcement_id', 'DESC']],
        lock: t.LOCK.UPDATE, // Lock the row
        transaction: t,
      });
  
      const idPrefix = "ANN";
      const initialId = "001";
      let newId = idPrefix + initialId;
  
      if (lastAnnouncement) {
        const lastIdNumber = parseInt(lastAnnouncement.announcement_id.substring(idPrefix.length));
        newId = `${idPrefix}${(lastIdNumber + 1).toString().padStart(initialId.length, '0')}`;
      }
  
      announcement.announcement_id = newId;
    });
  });

  return Announcements;
};
