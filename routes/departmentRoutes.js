const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { getAllDepartments, createDepartment, updateDepartment } = require('../controllers/departmentController');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');

router.get('/all', authMiddleware, checkPermission(""), getAllDepartments);
router.post('/create', authMiddleware, checkPermission(""), createDepartment);
router.put('/update/:id', authMiddleware, checkPermission(""), updateDepartment);

module.exports = router;
