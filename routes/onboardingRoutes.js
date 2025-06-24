const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { getJoinUsRequests, createJoinUsRequest, cancelJoinUsRequest, revokeJoinUsRequest, reAttemptJoinUsRequest, getJoinUsRequestSubmission, generateJoinUsPayroll, getActiveJoinUsPayroll } = require('../controllers/onboardingController');

router.get('/join-us-requests/all', authMiddleware, checkPermission(""), getJoinUsRequests);
router.post('/join-us-requests/create', authMiddleware, checkPermission(""), createJoinUsRequest);
router.put('/join-us-requests/cancel/:join_us_request_id', authMiddleware, checkPermission(""), cancelJoinUsRequest);
router.put('/join-us-requests/revoke/:join_us_request_id', authMiddleware, checkPermission(""), revokeJoinUsRequest);
router.put('/join-us-requests/reattempt/:join_us_request_id', authMiddleware, checkPermission(""), reAttemptJoinUsRequest);
router.get('/join-us-requests/submission/:join_us_request_id', authMiddleware, checkPermission(""), getJoinUsRequestSubmission);
router.post('/join-us-requests/generate-payroll/:join_us_request_id', authMiddleware, checkPermission(""), generateJoinUsPayroll);
router.get('/join-us-requests/active-payroll/:join_us_request_id', authMiddleware, checkPermission(""), getActiveJoinUsPayroll);

module.exports = router;
