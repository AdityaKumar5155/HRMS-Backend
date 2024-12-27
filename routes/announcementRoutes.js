const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcementController');
const {authMiddleware} = require('../middlewares/authMiddleware');

router.use(authMiddleware);

router.post('/create', announcementController.createAnnouncement);
router.get('/', announcementController.getAnnouncements);

module.exports = router;
