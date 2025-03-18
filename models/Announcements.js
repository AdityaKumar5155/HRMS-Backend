'use strict';
const { Model } = require('sequelize');
const { UTCtoIST } = require('../utils/UTCtoIST');
module.exports = (sequelize, DataTypes) => {
  class Announcements extends Model {
    static associate(models) {
      this.belongsTo(models.Employee, { foreignKey: 'employee_id', onDelete: 'CASCADE', onUpdate: 'CASCADE' });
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
    const lastAnnouncement = await Announcements.findOne({
      order: [['announcement_id', 'DESC']], // Get the last inserted announcement
    });

    const idPrefix = "ANN";
    const initialId = "001";

    let firstId = idPrefix+initialId; // Default first ID

    if (lastAnnouncement) {
      const lastIdNumber = parseInt(lastAnnouncement.announcement_id.substring(1)); // Extract numeric part
      const nextIdNumber = lastIdNumber + 1;
      firstId = `${idPrefix}${nextIdNumber.toString().padStart(initialId.length, '0')}`; // Format to A001, A002...
    }

    announcement.announcement_id = firstId; // Assign new ID
  });

  return Announcements;
};
