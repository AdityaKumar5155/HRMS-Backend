const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middlewares/authMiddleware');
const { checkPermission } = require('../middlewares/checkPermission');
const { PERMISSIONS } = require('../constants');
const { getAllBranches, updateBranch, createBranch } = require('../controllers/branchController');

router.get('/all', authMiddleware, checkPermission(""), getAllBranches);
router.put('/update/:id', authMiddleware, checkPermission(""), updateBranch);
router.post('/create', authMiddleware, checkPermission(""), createBranch);

module.exports = router;
