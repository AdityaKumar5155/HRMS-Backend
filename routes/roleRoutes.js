const express = require('express');
const router = express.Router();
const {createRole, getAllRoles, getRolePermissions} = require('../controllers/roleController');
const {authMiddleware} = require('../middlewares/authMiddleware');

router.use(authMiddleware);

router.post('/create', createRole);
router.get('/', getAllRoles);
router.get('/permissions/:role_id', authMiddleware ,getRolePermissions)

module.exports = router;
