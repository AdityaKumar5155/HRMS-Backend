const express = require('express');
const router = express.Router();

const {authMiddleware} = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { createShift, getShifts, updateShift, deleteShift, getShift, getShiftSchedulingEmployees, getShiftBatches, enableShift, disableShift } = require('../controllers/shiftController');

router.use(authMiddleware);

router.post('/create/:process_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), createShift);
router.put('/update/:shift_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), updateShift); 
router.get('/view/:shift_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), getShift);
router.get('/employees', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), getShiftSchedulingEmployees);
router.get('/batches/:shift_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), getShiftBatches);
router.get('/enable/:shift_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), enableShift);
router.get('/disable/:shift_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), disableShift);
router.delete('/:shift_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), deleteShift); 
router.get('/:process_id', authMiddleware, checkPermission(PERMISSIONS.MANAGE_PAYROLL), getShifts);

module.exports = router;
