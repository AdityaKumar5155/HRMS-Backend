const express = require('express');
const router = express.Router();
const { getAllEmployees, updateEmployee, getProfile, createEmployee, getEmployee } = require('../controllers/employeeController');
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../services/CheckPermission');
const { PERMISSIONS } = require('../constants');

router.use(authMiddleware);

router.get('/all', authMiddleware, checkPermission(PERMISSIONS.AUDIT_EMPLOYEE) ,getAllEmployees);
router.put('/update/:employeeId', checkPermission(PERMISSIONS.UPDATE_EMPLOYEE),updateEmployee);
router.get('/profile', getProfile);
router.post('/create', checkPermission(PERMISSIONS.CREATE_EMPLOYEE),createEmployee);
router.get('/:employeeId', checkPermission(PERMISSIONS.AUDIT_EMPLOYEE), getEmployee)

module.exports = router;