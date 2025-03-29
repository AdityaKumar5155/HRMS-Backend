const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { getDepartmentProcesses } = require('../controllers/processController');

router.get('/:department', authMiddleware, checkPermission(""), getDepartmentProcesses);

module.exports = router;
