const { Employees, Employee_Roles } = require('../models');
const getAllEmployees = async (req, res) => {
    try {
      const allEmployees = await Employees.findAll({
        attributes: ['employee_id', 'first_name', 'last_name']
      });
      res.json({employees : allEmployees, success: true});
    } catch (err) {
      res.status(500).json({ message: 'Error fetching employees', error: err.message });
    }
  };

  const getProfile = async (req, res) => {
    const {id} = req.user;
    try {
      const employeeProfile = await Employees.findByPk(id , {
        attributes: ['employee_id', 'first_name', 'last_name', 'email']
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
  
      const newUser = await Employees.create({
        first_name,
        last_name,
        email,
        password: hashedPassword,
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
      await Employees.update(updatedData, { where: { employee_id: employeeId } });
      res.json({ message: 'Employee updated successfully', success : true });
    } catch (err) {
      res.status(500).json({ message: 'Error updating employee', error: err.message });
    }
  };

  const getEmployee = async (req, res) => {
    try {
      const { employeeId } = req.params;
      const employee = await Employees.findByPk(employeeId, {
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

const getEmployeePermissions = async (req, res) => {
    try {
        const { id } = req.user;
        const permissionsArray = req.permissions;
        const response = {
            permissions: permissionsArray,
            employee_id: id,
        }

        res.json({ response: response });
    } catch (error) {
        console.error('Error fetching employee permissions:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

  const assignRolesToEmployee = async (req, res) => {
    try {
      const { employee_id, roles } = req.body;
      if (!employee_id || !roles || !Array.isArray(roles)) {
        return res.status(400).json({
          message: 'Employee ID and an array of roles are required',
        });
      }
      const employeeRoles = roles.map((role_id) => ({
        employee_id,
        role_id,
      }));
  
      // Transaction for atomic operation
      const transaction = await sequelize.transaction();
      try {
        await Employee_Roles.bulkCreate(employeeRoles, { transaction });
        await transaction.commit();
  
        return res.status(200).json({
          message: 'Roles assigned successfully',
          success: true,
        });
      } catch (err) {
        await transaction.rollback();
        throw err;
      }
    } catch (err) {
      console.error('Error assigning roles:', err);
      return res.status(500).json({
        message: 'Error assigning roles',
        error: err.message,
      });
    }
  };



module.exports = {
    getAllEmployees,
    updateEmployee,
    getProfile,
    createEmployee,
    getEmployee,
    getEmployeePermissions,
    assignRolesToEmployee
}