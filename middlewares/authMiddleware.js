const jwt = require('jsonwebtoken');
const {GetEmployeePermissionsService} = require('../services/GetEmployeePermissionsService');
require('dotenv').config();

const authMiddleware = async (req, res, next) => {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ message: 'Access Denied' });

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    const permissionsArray = await GetEmployeePermissionsService(verified?.id)
    req.permissions = permissionsArray;
    next();
  } catch (err) {
    res.status(400).json({ message: 'Invalid Token', err });
  }
};

module.exports = { authMiddleware }