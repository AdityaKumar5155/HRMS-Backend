const express = require('express');
const router = express.Router();
const { getManagerPermissions } = require('../controllers/managerController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.get('/register', authMiddleware ,getManagerPermissions);

module.exports = router;
