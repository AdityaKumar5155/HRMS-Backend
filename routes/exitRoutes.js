const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const {
    applyResignationApplication,
    getAllResignationApplications,
    getReviewResignationApplication,
    getMyResignationApplications,
    getMyResignationApplication,
    cancelResignationApplication,
    rejectResignationApplication,
    approveResignationApplication,
    resignedEmployeeLeftCompany,
    terminatedEmployeeLeftCompany,
    terminateEmployee,
    getTerminations,
    getTermination
} = require('@/controllers/exitController');

router.post('/resignations/apply', authMiddleware, applyResignationApplication);
router.get('/resignations/all', authMiddleware, checkPermission(""), getAllResignationApplications);
router.get('/resignations/review/:resignation_application_id', authMiddleware, getReviewResignationApplication);
router.get('/resignations/', authMiddleware, getMyResignationApplications);
router.get('/resignations/:resignation_application_id', authMiddleware, getMyResignationApplication);
router.patch('/resignations/cancel/:resignation_application_id', authMiddleware, cancelResignationApplication);
router.patch('/resignations/reject/:resignation_application_id', authMiddleware, checkPermission(""), rejectResignationApplication);
router.post('/resignations/approve/:resignation_application_id', authMiddleware, checkPermission(""), approveResignationApplication);
router.patch('/resignations/employee-left/:resignation_application_id', authMiddleware, checkPermission(""), resignedEmployeeLeftCompany);

router.get('/terminations/all', authMiddleware, checkPermission(""), getTerminations);
router.get('/terminations/:termination_id', authMiddleware, checkPermission(""), getTermination);
router.post('/terminations/create', authMiddleware, checkPermission(""), terminateEmployee);
router.patch('/terminations/employee-left/:resignation_application_id', authMiddleware, checkPermission(""), terminatedEmployeeLeftCompany);

module.exports = router;
