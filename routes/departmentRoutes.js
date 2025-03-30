const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { getAllDepartments } = require('../controllers/departmentController');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');

router.get('/all', authMiddleware, checkPermission(""), getAllDepartments);

module.exports = router;
