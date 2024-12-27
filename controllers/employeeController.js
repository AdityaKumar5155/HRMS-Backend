const { Employee } = require('../models/');
const getAllEmployees = async (req, res) => {
    try {
      const employees = await Employee.findAll();
      res.json(employees);
    } catch (err) {
      res.status(500).json({ message: 'Error fetching employees', error: err.message });
    }
  };
  
  const updateEmployee = async (req, res) => {
    try {
      const { employeeId } = req.params;
      const updatedData = req.body;
  
      const employee = await Employee.update(updatedData, { where: { id: employeeId } });
      res.json({ message: 'Employee updated successfully', employee });
    } catch (err) {
      res.status(500).json({ message: 'Error updating employee', error: err.message });
    }
  };

module.exports = {
    getAllEmployees,
    updateEmployee
}