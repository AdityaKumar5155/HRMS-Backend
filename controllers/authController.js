const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const {employees, managers} = require('../models');

require('dotenv').config();

const loginEmployee = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'Missing email or password' });
  try {
    const user = await employees.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign({ id: user.employee_id, is_manager: false }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in', error: err.message });
  }
};

const loginManager = async (req, res) => {
  const { email, password } = req.body;
  if (!email ||!password) return res.status(400).json({ message: 'Missing email or password' });
  try {
    const user = await managers.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign({ id: user.manager_id, is_manager: true }, process.env.JWT_SECRET, { expiresIn: '24h' });
    res.json({ token, message: 'Login successful', success: true });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching user', error: err.message });
  }
}

const validateToken = async (req, res) => {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Unauthorized' });
  res.json({user, success : true, message : 'Token Validated'})
}

module.exports = {
  loginEmployee,
  loginManager,
  validateToken
};