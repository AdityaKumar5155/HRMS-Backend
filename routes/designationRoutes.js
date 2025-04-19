const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { getDepartmentDesignations, addDesignationToDepartment, updateDesignation } = require('../controllers/designationController');

router.get('/:departmentId', authMiddleware, checkPermission(""), getDepartmentDesignations);
router.post('/create/:departmentId', addDesignationToDepartment);
router.put('/update/:designationId', updateDesignation);

module.exports = router;
