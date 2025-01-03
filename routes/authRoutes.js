const express = require('express');
const router = express.Router();
const { loginManager, validateToken, loginEmployee } = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/employee-login', loginEmployee);
router.post('/manager-login', loginManager);
router.get('/validate', authMiddleware ,validateToken);

module.exports = router;
