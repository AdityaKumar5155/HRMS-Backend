const express = require('express');
const router = express.Router();
const {createRole, getAllRoles, getRolePermissions, updateRole, deleteRole, assignPermissionsToRole} = require('../controllers/roleController');
const {authMiddleware} = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');

router.use(authMiddleware);

router.post('/create', checkPermission(PERMISSIONS.CREATE_ROLE), createRole);
router.get('/all', checkPermission(PERMISSIONS.AUDIT_ROLE), getAllRoles);
router.get('/permissions/:role_id', authMiddleware , checkPermission(PERMISSIONS.AUDIT_ROLE), getRolePermissions)
router.put('/update/:role_id', authMiddleware, checkPermission(PERMISSIONS.UPDATE_ROLE) ,updateRole)
router.post('/assign-permissions/:role_id', authMiddleware, checkPermission(PERMISSIONS.UPDATE_ROLE), assignPermissionsToRole)
router.delete('/:role_id', authMiddleware, checkPermission(PERMISSIONS.DELETE_ROLE), deleteRole)

module.exports = router;
