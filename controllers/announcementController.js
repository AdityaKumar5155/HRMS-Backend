const { Announcement } = require('../models')
 const createAnnouncement = async (req, res) => {
    try {
      const { title, content } = req.body;
  
      const announcement = await Announcement.create({
        title,
        content,
        date: new Date(),
      });
  
      res.status(201).json({ message: 'Announcement created successfully', announcement });
    } catch (err) {
      res.status(500).json({ message: 'Error creating announcement', error: err.message });
    }
  };
  
  const getAnnouncements = async (req, res) => {
    try {
      const announcements = await Announcement.findAll();
      res.json(announcements);
    } catch (err) {
      res.status(500).json({ message: 'Error fetching announcements', error: err.message });
    }
  };

module.exports = { 
    createAnnouncement,
    getAnnouncements
}