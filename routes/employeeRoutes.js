const express = require('express');
const router = express.Router();
const { getAllEmployees, updateEmployee, getProfile, createEmployee, getEmployee, getEmployeePermissions, assignShiftBatchToEmployee, getEmployeeShiftInfo } = require('../controllers/employeeController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');

router.get('/permissions', authMiddleware, getEmployeePermissions);
router.get('/all', authMiddleware, checkPermission(PERMISSIONS.AUDIT_JOINUS) ,getAllEmployees);
router.put('/update/:employeeId', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS),updateEmployee);
router.get('/profile', authMiddleware, getProfile);
router.post('/create', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS),createEmployee);
router.post('/assign-shift/:employeeId', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS), assignShiftBatchToEmployee);
router.get('/shift-info/:employeeId', authMiddleware, checkPermission(PERMISSIONS.AUDIT_JOINUS), getEmployeeShiftInfo);
router.get('/:employeeId', authMiddleware, checkPermission(PERMISSIONS.AUDIT_JOINUS), getEmployee);


module.exports = router;