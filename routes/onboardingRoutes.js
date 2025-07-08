const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { getJoinUsRequests, createJoinUsRequest, cancelJoinUsRequest, revokeJoinUsRequest, reAttemptJoinUsRequest, getJoinUsRequestSubmission, generateJoinUsPayroll, getActiveJoinUsPayroll, reviseJoinUsPayroll, assignTrainingJoinUs, onboardEmployee, getActiveEmployeeTrainingJoinUs, reviseEmployeeTrainingJoinUs, getActiveOnboardEmployeeJoinUs, employeeJoining } = require('../controllers/onboardingController');

router.get('/join-us-requests/all', authMiddleware, checkPermission(""), getJoinUsRequests);
router.post('/join-us-requests/create', authMiddleware, checkPermission(""), createJoinUsRequest);
router.put('/join-us-requests/cancel/:join_us_request_id', authMiddleware, checkPermission(""), cancelJoinUsRequest);
router.put('/join-us-requests/revoke/:join_us_request_id', authMiddleware, checkPermission(""), revokeJoinUsRequest);
router.put('/join-us-requests/reattempt/:join_us_request_id', authMiddleware, checkPermission(""), reAttemptJoinUsRequest);
router.get('/join-us-requests/submission/:join_us_request_id', authMiddleware, checkPermission(""), getJoinUsRequestSubmission);
router.post('/join-us-requests/generate-payroll/:join_us_request_id', authMiddleware, checkPermission(""), generateJoinUsPayroll);
router.get('/join-us-requests/active-payroll/:join_us_request_id', authMiddleware, checkPermission(""), getActiveJoinUsPayroll);
router.post('/join-us-requests/revise-payroll/:join_us_request_id', authMiddleware, checkPermission(""), reviseJoinUsPayroll);
router.post('/join-us-requests/assign-training/:join_us_request_id', authMiddleware, checkPermission(""), assignTrainingJoinUs);
router.get('/join-us-requests/active-training/:join_us_request_id', authMiddleware, checkPermission(""), getActiveEmployeeTrainingJoinUs);
router.post('/join-us-requests/revise-training/:join_us_request_id', authMiddleware, checkPermission(""), reviseEmployeeTrainingJoinUs);
router.post('/join-us-requests/onboard-employee/:join_us_request_id', authMiddleware, checkPermission(""), onboardEmployee);
router.get('/join-us-requests/active-onboard/:join_us_request_id', authMiddleware, checkPermission(""), getActiveOnboardEmployeeJoinUs);
router.post('/join-us-requests/revise-onboard/:join_us_request_id', authMiddleware, checkPermission(""), reviseEmployeeTrainingJoinUs);
router.patch('/join-us-requests/employee-joining/:join_us_request_id', authMiddleware, checkPermission(""), employeeJoining);

module.exports = router;
