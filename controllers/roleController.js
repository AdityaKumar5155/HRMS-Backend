const { Roles, Role_Permissions, Permissions } = require('../models');
const { sequelize } = require('../models'); 

const createRole = async (req, res) => {
  const { role_name } = req.body;
  if (!role_name) {
    return res.status(400).json({ message: 'Role name is required' });
  }
  try {
    const newRole = await Roles.create({ name : role_name });
    res.status(200).json({ message: 'Role created successfully', role: newRole, success : true });
  } catch (err) {
    res.status(500).json({ message: 'Error creating role', error: err.message });
  }
};

const assignPermissionsToRole = async (req, res) => {
  try {
    const { role_id } = req.params;
    const { permissions } = req.body;

    if (!role_id || !permissions || !Array.isArray(permissions)) {
      return res.status(400).json({
        message: "Role ID and an array of permissions are required",
      });
    }

    const rolePermissions = permissions.map((permission_id) => ({
      role_id,
      permission_id,
    }));

    // Start a transaction
    const transaction = await sequelize.transaction();
    try {
      // Step 1: Remove all old permissions for the role
      await Role_Permissions.destroy({
        where: { role_id },
        transaction,
      });

      // Step 2: Insert new permissions
      if (rolePermissions.length > 0) {
        await Role_Permissions.bulkCreate(rolePermissions, { transaction });
      }

      // Commit the transaction
      await transaction.commit();

      return res.status(200).json({
        message: "Permissions assigned successfully",
        success: true,
      });
    } catch (err) {
      await transaction.rollback();
      console.error("Transaction failed:", err);
      return res.status(500).json({
        message: "Error assigning permissions",
        error: err.message,
      });
    }
  } catch (err) {
    console.error("Error assigning permissions:", err);
    return res.status(500).json({
      message: "Error assigning permissions",
      error: err.message,
    });
  }
};



const getRolePermissions = async (req, res) => {
  try {
    const { role_id } = req.params;
    if (!role_id) {
      return res.status(400).json({ message: 'Role ID is required' });
    }
    const rolePermissions = await Roles.findOne({
      where: { id : role_id },
      include: {
        model: Permissions,
        attributes: ['id', 'name'],
        through: {
          model: Role_Permissions,
          attributes: [] // Exclude intermediate table attributes if not needed
        },
      },
    });
    const permissionsArray = rolePermissions?.Permissions || [];
    res.json({ data: permissionsArray, success: true });
  } catch (err) {
    console.error('Error fetching role permissions:', err);
    return res.status(500).json({ message: 'Error fetching role permissions', error: err.message });
  }
}


const getAllRoles = async (req, res) => {
  try {
    const allRoles = await Roles.findAll();
    res.json({data: allRoles, success : true});
  } catch (err) {
    res.status(500).json({ message: 'Error fetching roles', error: err.message });
  }
};

const updateRole = async (req, res) => {
  const { role_id } = req.params;
  const { role_name } = req.body;

  // Check for missing fields
  if (!role_id || !role_name) {
    return res.status(400).json({ message: 'Role ID and role name are required' });
  }

  try {
    // Update the role
    await Roles.update({ name : role_name },{ where: { id : role_id } });

    return res.status(200).json({ message: 'Role updated successfully', success : true });
  } catch (error) {
    console.error('Error updating role:', error);
    return res.status(500).json({ message: 'An error occurred while updating the role' });
  }
}

const deleteRole = async (req, res) => {
  try{
    const { role_id } = req.params;
    if (!role_id) {
      return res.status(400).json({ message: 'Role ID is required' });
    }
    await Roles.destroy({ where: { id : role_id } });
    return res.status(200).json({ message: 'Role deleted successfully', success: true });
  } catch (error) {
    console.error('Error deleting role:', error);
    return res.status(500).json({ message: 'An error occurred while deleting the role' });
  }
}
const assignRoleToEmployee = async (req, res) => {
  let transaction;
  try{
    const employeeId = req.params.employee_id;
    if (!employeeId){
      
    }
    const body = req.body;
  } catch (error) {
    if (transaction){
      await transaction.commit();
    }
  }
}

module.exports = {
    createRole,
    getAllRoles,
    assignPermissionsToRole,
    getRolePermissions,
    updateRole,
    deleteRole
}
