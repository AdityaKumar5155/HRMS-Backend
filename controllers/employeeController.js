const { employees } = require('../models');
const getAllEmployees = async (req, res) => {
    try {
      const allEmployees = await employees.findAll({
        attributes: ['employee_id', 'firstName', 'lastName']
      });
      res.json({employees : allEmployees, success: true});
    } catch (err) {
      res.status(500).json({ message: 'Error fetching employees', error: err.message });
    }
  };

  const getProfile = async (req, res) => {
    const {id, is_manager} = req.user;
    if (is_manager) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    try {
      const employeeProfile = await employees.findByPk(id , {
        attributes: ['employee_id', 'firstName', 'lastName', 'email', 'designation', 'department']
      });
      if (!employeeProfile) {
        return res.status(404).json({ message: 'Employee not found' });
      }
      res.json({ profile : employeeProfile, success: true });
    } catch (err) {
      res.status(500).json({ message: 'Error fetching employee', error: err.message });
    }
  }

  const createEmployee = async (req, res) => {
    const { first_name, last_name, email, password, designation, department } = req.body;
    if (!first_name ||!last_name ||!email ||!password ||!designation ||!department) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
  
      const newUser = await employees.create({
        first_name,
        last_name,
        email,
        password_hash: hashedPassword,
        designation,
        department,
      });
  
      res.status(200).json({ message: 'User registered successfully', user: newUser, success: true });
    } catch (err) {
      res.status(500).json({ message: 'Error registering user', error: err.message });
    }
  };
  
  const updateEmployee = async (req, res) => {
    try {
      const { employeeId } = req.params;
      const updatedData = req.body;
      await employees.update(updatedData, { where: { employee_id: employeeId } });
      res.json({ message: 'Employee updated successfully', success : true });
    } catch (err) {
      res.status(500).json({ message: 'Error updating employee', error: err.message });
    }
  };

  const getEmployee = async (req, res) => {
    try {
      const { employeeId } = req.params;
      const employee = await employees.findByPk(employeeId, {
        attributes: ['employee_id', 'first_name', 'last_name']
      });
      if (!employee) {
        return res.status(404).json({ message: 'Employee not found' });
      }
      res.json({ employee : employee, success : true });
    } catch (err) {
      res.status(500).json({ message: 'Error fetching employee', error: err.message });
    }
  }

module.exports = {
    getAllEmployees,
    updateEmployee,
    getProfile,
    createEmployee,
    getEmployee
}