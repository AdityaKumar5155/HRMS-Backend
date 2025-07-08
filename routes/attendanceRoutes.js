const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { checkIn, getAllAttendanceRecords, checkOut, employeeAttendanceStatus, startOfficialBreak, endOfficialBreak, startPersonalBreak, endPersonalBreak, getEmployeeAttendanceRecords } = require('../controllers/attendanceController');

router.post('/check-in', authMiddleware, checkIn);
router.get('/check-out', authMiddleware, checkOut);
router.get('/start-official-break', authMiddleware, startOfficialBreak);
router.get('/end-official-break', authMiddleware, endOfficialBreak);
router.post('/start-personal-break', authMiddleware, startPersonalBreak);
router.get('/end-personal-break', authMiddleware, endPersonalBreak);
router.get('/employee-status', authMiddleware, employeeAttendanceStatus)
router.get('/all', authMiddleware, checkPermission(""), getAllAttendanceRecords);
router.get('/employee-all', authMiddleware, getEmployeeAttendanceRecords)

module.exports = router;
