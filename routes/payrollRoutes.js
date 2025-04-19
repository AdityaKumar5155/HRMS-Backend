const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { 
    generatePayroll, 
    updatePayrollComponentPolicies, 
    getPayrollComponentPolicies,
    getPayrollDateSettings,
    updatePayrollDateSettings
} = require('../controllers/payrollController');

router.post('/generate', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), generatePayroll);
router.put('/components/policies', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), updatePayrollComponentPolicies);
router.get('/components/policies', authMiddleware, checkPermission(PERMISSIONS.AUDIT_PAYROLL), getPayrollComponentPolicies);
router.get('/date-settings', authMiddleware, checkPermission(PERMISSIONS.AUDIT_PAYROLL), getPayrollDateSettings);
router.put('/date-settings', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), updatePayrollDateSettings);

module.exports = router;