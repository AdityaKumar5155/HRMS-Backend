const { PERMISSIONS } = require('../constants');
const { roles, role_permissions, permissions } = require('../models');
const { checkPermission } = require('../services/CheckPermission');

const createRole = async (req, res) => {
  checkPermission(req, res, PERMISSIONS.CREATE_ROLE)
  const { role_name } = req.body;
  if (!role_name) {
    return res.status(400).json({ message: 'Role name is required' });
  }
  try {
    const newRole = await roles.create({ role_name });
    res.status(201).json({ message: 'Role created successfully', role: newRole });
  } catch (err) {
    res.status(500).json({ message: 'Error creating role', error: err.message });
  }
};

const assignPermissionsToRole = async (req, res) => {
  try {
    checkPermission(req, res, PERMISSIONS.UPDATE_ROLE);

    const { role_id, permissions } = req.body;

    // Validate input
    if (!role_id || !permissions || !Array.isArray(permissions)) {
      return res.status(400).json({
        message: 'Role ID and an array of permissions are required',
      });
    }

    // Prepare bulk insert data
    const rolePermissions = permissions.map((permission_id) => ({
      role_id,
      permission_id,
    }));

    // Transaction for atomic operation
    const transaction = await sequelize.transaction();
    try {
      await role_permissions.bulkCreate(rolePermissions, { transaction });
      await transaction.commit();

      return res.status(200).json({
        message: 'Permissions assigned successfully',
      });
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (err) {
    console.error('Error assigning permissions:', err);
    return res.status(500).json({
      message: 'Error assigning permissions',
      error: err.message,
    });
  }
};


const getRolePermissions = async (req, res) => {
  checkPermission(req, res, PERMISSIONS.AUDIT_ROLE);
  try {
    const { role_id } = req.params;
    if (!role_id) {
      return res.status(400).json({ message: 'Role ID is required' });
    }
    const rolePermissions = await roles.findOne({
      where: { role_id },
      include: {
        model: permissions,
        attributes: ['permission_id', 'permission_name'],
        through: {
          model: role_permissions,
          attributes: [] // Exclude intermediate table attributes if not needed
        },
      },
    });
    const permissionsArray = rolePermissions?.permissions || [];
    res.json({ permissions: permissionsArray });
  } catch (err) {
    console.error('Error fetching role permissions:', err);
    return res.status(500).json({ message: 'Error fetching role permissions', error: err.message });
  }
}


const getAllRoles = async (req, res) => {
  checkPermission(req, res, PERMISSIONS.AUDIT_ROLE)
  try {
    const allRoles = await roles.findAll();
    res.json({roles: allRoles});
  } catch (err) {
    res.status(500).json({ message: 'Error fetching roles', error: err.message });
  }
};

const updateRole = async (req, res) => {
  checkPermission(req, res, PERMISSIONS.UPDATE_ROLE)
  const { role_id } = req.params;
const { role_name } = req.body;

// Check for missing fields
if (!role_id || !role_name) {
  return res.status(400).json({ message: 'Role ID and role name are required' });
}

try {
  // Update the role
  const [updatedCount] = await roles.update(
    { role_name },
    { where: { role_id } }
  );

  // Check if the role was updated
  if (updatedCount === 0) {
    return res.status(404).json({ message: 'Role not found or no changes made' });
  }

  return res.status(200).json({ message: 'Role updated successfully' });
} catch (error) {
  console.error('Error updating role:', error);
  return res.status(500).json({ message: 'An error occurred while updating the role' });
}
}

module.exports = {
    createRole,
    getAllRoles,
    assignPermissionsToRole,
    getRolePermissions,
    updateRole
}
