const {announcement} = require("../models");

const createAnnouncement = async (req, res) => {
  try {
    const { title, content } = req.body;

    const newAnnouncement = await announcement.create({
      title,
      content,
      date: new Date(),
    });

    res.status(200).json({ message: 'Announcement created successfully', announcement : newAnnouncement, success: true });
  } catch (err) {
    res.status(500).json({ message: 'Error creating announcement', error: err.message });
  }
};

const getAnnouncements = async (req, res) => {
  try {
    const allAnnouncements = await announcement.findAll();
    res.json({announcements : allAnnouncements});
  } catch (err) {
    res.status(500).json({ message: 'Error fetching announcements', error: err.message });
  }
};

module.exports = {
  createAnnouncement,
  getAnnouncements
}