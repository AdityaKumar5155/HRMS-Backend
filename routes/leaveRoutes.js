const express = require('express');
const router = express.Router();
const {authMiddleware} = require('../middlewares/authMiddleware');
const { createLeavePolicy, updateLeavePolicy, disableLeavePolicy, enableLeavePolicy, getLeavePolicies, getLeavePolicy, getActiveNonSpecialLeaves, applyLeaveApplication, getAllLeaveApplications, getReviewLeaveApplication, getMyLeaveApplication, getMyLeaveApplications, cancelLeaveApplication, rejectLeaveApplication, approveLeaveApplication } = require('../controllers/leaveController');
const { checkPermission } = require('../middlewares/checkPermission');

router.post('/create-policy', authMiddleware, checkPermission(""), createLeavePolicy);
router.put('/update-policy/:leave_policy_id', authMiddleware, checkPermission(""), updateLeavePolicy);
router.patch('/disable-policy/:leave_policy_id', authMiddleware, checkPermission(""), disableLeavePolicy);
router.patch('/enable-policy/:leave_policy_id', authMiddleware, checkPermission(""), enableLeavePolicy);
router.get('/policies', authMiddleware, checkPermission(""), getLeavePolicies);
router.get('/policy/:leave_policy_id', authMiddleware, checkPermission(""), getLeavePolicy);

router.get('/active-non-special-leaves', authMiddleware, getActiveNonSpecialLeaves);
router.post('/apply-leave/:leave_policy_id', authMiddleware, applyLeaveApplication)
router.get('/applications/all', authMiddleware, checkPermission(""), getAllLeaveApplications);
router.get('/review-application/:leave_application_id', authMiddleware, checkPermission(""), getReviewLeaveApplication);
router.get('/applications', authMiddleware, getMyLeaveApplications);
router.get('/applications/:leave_application_id', authMiddleware, getMyLeaveApplication);
router.patch('/cancel-application/:leave_application_id', authMiddleware, cancelLeaveApplication);
router.patch('/reject-application/:leave_application_id', authMiddleware, checkPermission(""), rejectLeaveApplication);
router.patch('/approve-application/:leave_application_id', authMiddleware, checkPermission(""), approveLeaveApplication);

module.exports = router;
