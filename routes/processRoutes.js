const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { getDepartmentProcesses, addProcessToDepartment, updateProcess } = require('../controllers/processController');

router.get('/:departmentId', authMiddleware, checkPermission(""), getDepartmentProcesses);
router.post('/create/:departmentId', addProcessToDepartment);
router.put('/update/:processId', updateProcess);

module.exports = router;
