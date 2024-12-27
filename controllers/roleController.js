const { Role } = require('../models');

const createRole = async (req, res) => {
  const { role_name } = req.body;

  try {
    const newRole = await Role.create({ role_name });
    res.status(201).json({ message: 'Role created successfully', role: newRole });
  } catch (err) {
    res.status(500).json({ message: 'Error creating role', error: err.message });
  }
};

const getAllRoles = async (req, res) => {
  try {
    const roles = await Role.findAll();
    res.json(roles);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching roles', error: err.message });
  }
};

const getRolePermissions = async (req, res) => {
  const { role_id } = req.params;
  
}

module.exports = {
    createRole,
    getAllRoles
}
