const express = require('express');
const router = express.Router();
const { getAllPermissions } = require('../controllers/permissionController');
const {authMiddleware} = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');

router.use(authMiddleware);

router.get('/all', checkPermission(PERMISSIONS.AUDIT_ROLE), getAllPermissions);

module.exports = router;
