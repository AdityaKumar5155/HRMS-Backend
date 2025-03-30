const express = require('express');
const router = express.Router();
const { validateToken, loginEmployee } = require('../controllers/authController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/login', loginEmployee);
router.get('/validate', authMiddleware ,validateToken);

module.exports = router;
