const express = require('express');
const router = express.Router();
const { getAllEmployees, updateEmployee, getProfile, createEmployee, getEmployee, getEmployeePermissions } = require('../controllers/employeeController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');

router.get('/permissions', authMiddleware, getEmployeePermissions);
router.get('/all', authMiddleware, checkPermission(PERMISSIONS.AUDIT_EMPLOYEE) ,getAllEmployees);
router.put('/update/:employeeId', authMiddleware, checkPermission(PERMISSIONS.UPDATE_EMPLOYEE),updateEmployee);
router.get('/profile', authMiddleware, getProfile);
router.post('/create', authMiddleware, checkPermission(PERMISSIONS.CREATE_EMPLOYEE),createEmployee);
router.get('/:employeeId', authMiddleware, checkPermission(PERMISSIONS.AUDIT_EMPLOYEE), getEmployee);


module.exports = router;