const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { getCareerSubmission, getCareerSubmissions, getContactRequests, getContactRequest } = require('../controllers/submissionController');

router.get('/contacts', authMiddleware, checkPermission(""), getContactRequests);
router.get('/careers', authMiddleware, checkPermission(""), getCareerSubmissions);
router.get('/contacts/:contact_id', authMiddleware, checkPermission(""), getContactRequest);
router.get('/careers/:career_id', authMiddleware, checkPermission(""), getCareerSubmission);

module.exports = router;
