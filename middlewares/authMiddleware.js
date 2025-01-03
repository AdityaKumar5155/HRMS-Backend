const jwt = require('jsonwebtoken');
const {getManagerPermissionsService} = require('../services/GetManagerPermissionsService');
require('dotenv').config();

const authMiddleware = async (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'Access Denied' });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    if (verified?.is_manager){
        const permissionsArray = await getManagerPermissionsService(verified?.id)
        req.permissions = permissionsArray;
    }
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid Token' });
  }
};

module.exports = { authMiddleware }