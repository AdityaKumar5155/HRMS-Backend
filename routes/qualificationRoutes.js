const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { getAllQualifications } = require('../controllers/qualificationController');

router.get('/all', authMiddleware, checkPermission(""), getAllQualifications);

module.exports = router;
