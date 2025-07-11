const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { updateEmployeeProfileByHR } = require('../controllers/profileController');

router.post('/update/:employee_id', authMiddleware, checkPermission(""), updateEmployeeProfileByHR);
router.get('/:employee_id', authMiddleware, checkPermission(""), )

module.exports = router;
