const express = require('express');
const router = express.Router();
const { getManagerPermissions, createManager, updateManager, getAllManagers, getProfile, getManager, assignRolesToManager } = require('../controllers/managerController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../services/CheckPermission');
const { PERMISSIONS } = require('../constants');

router.get('/permissions', authMiddleware, checkPermission(PERMISSIONS.AUDIT_MANAGER) ,getManagerPermissions);4
router.put('/permissions', authMiddleware, checkPermission(PERMISSIONS.UPDATE_MANAGER), assignRolesToManager);
router.post('/create', authMiddleware, checkPermission(PERMISSIONS.CREATE_MANAGER), createManager);
router.put('/update/:managerId', authMiddleware, checkPermission(PERMISSIONS.UPDATE_MANAGER), updateManager);
router.get('/all', authMiddleware, checkPermission(PERMISSIONS.AUDIT_MANAGER), getAllManagers);
router.get('/profile', authMiddleware, getProfile);
router.get('/:managerId', authMiddleware, checkPermission(PERMISSIONS.AUDIT_MANAGER), getManager);

module.exports = router;
