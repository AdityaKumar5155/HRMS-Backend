const express = require('express');
const router = express.Router();
const { getAllEmployees, getProfile, createEmployee, getEmployee, getEmployeePermissions, assignShiftBatchToEmployee, getEmployeeShiftInfo, getAutocompleteEmployeeListByBatchAndBranch, changeBranch, changeDesignation, changeProcess, changeDepartment, getEmployeeCurrentPositionAndShift, getBasicProfile, getFullProfile, updateEmployeeProfile } = require('../controllers/employeeController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');

router.get('/permissions', authMiddleware, getEmployeePermissions);
router.get('/all', authMiddleware, checkPermission(PERMISSIONS.AUDIT_JOINUS) ,getAllEmployees);
router.put('/update/:employeeId', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS),updateEmployeeProfile);
router.get('/profile', authMiddleware, getProfile);
router.post('/create', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS),createEmployee);
router.post('/assign-shift/:employeeId', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS), assignShiftBatchToEmployee);
router.get('/shift-info/:employeeId', authMiddleware, checkPermission(PERMISSIONS.AUDIT_JOINUS), getEmployeeShiftInfo);
router.get('/autocomplete/branch-batch', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS), getAutocompleteEmployeeListByBatchAndBranch);
router.get('/basic-profile', authMiddleware, getBasicProfile);
router.get('/full-profile', authMiddleware, getFullProfile)
router.get('/:employeeId', authMiddleware, checkPermission(PERMISSIONS.AUDIT_JOINUS), getEmployee);
router.post('/change-branch/:employee_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS), changeBranch);
router.post('/change-designation/:employee_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS), changeDesignation);
router.post('/change-process/:employee_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS), changeProcess);
router.post('/change-department/:employee_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS), changeDepartment);
router.get('/employee-position-shift/:employeeId', authMiddleware, checkPermission(PERMISSIONS.MANAGE_JOINUS), getEmployeeCurrentPositionAndShift);



module.exports = router;