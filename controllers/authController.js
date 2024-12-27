const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { Employee, Manager } = require('../models');

require('dotenv').config();

const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await Employee.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });

    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign({ id: user.employee_id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: 'Error logging in', error: err.message });
  }
};

const register = async (req, res) => {
  const { first_name, last_name, email, password, designation, department } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await Employee.create({
      first_name,
      last_name,
      email,
      password_hash: hashedPassword,
      designation,
      department,
    });

    res.status(201).json({ message: 'User registered successfully', user: newUser });
  } catch (err) {
    res.status(500).json({ message: 'Error registering user', error: err.message });
  }
};

const loginManager = async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await Manager.findOne({ where: { email } });
    if (!user) return res.status(404).json({ message: 'User not found' });
    const validPassword = await bcrypt.compare(password, user.password_hash);
    if (!validPassword) return res.status(400).json({ message: 'Invalid password' });

    const token = jwt.sign({ id: user.employee_id }, process.env.JWT_SECRET, { expiresIn: '1h' });
    res.json({ token });
  } catch (err) {
    res.status(500).json({ message: 'Error fetching user', error: err.message });
  }
}

const validateToken = async (req, res) => {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Unauthorized' });
  res.json({user})
}

module.exports = {
  login,
  register,
  loginManager,
  validateToken
};