const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { getDepartmentDesignations } = require('../controllers/designationController');

router.get('/:department', authMiddleware, checkPermission(""), getDepartmentDesignations);

module.exports = router;
