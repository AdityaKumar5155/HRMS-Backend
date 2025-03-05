const { managers, manager_role } = require("../models");

const getManagerPermissions = async (req, res) => {
    try {
        const { id } = req.user;
        const permissionsArray = req.permissions;
        
        const response = {
            permissions: permissionsArray,
            manager_id: id,
        }

        res.json({ response: response });
    } catch (error) {
        console.error('Error fetching manager permissions:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
};

const createManager = async (req, res) => {
    const { first_name, last_name, email, password, designation, department } = req.body;
    if (!first_name ||!last_name ||!email ||!password ||!designation ||!department) {
      return res.status(400).json({ message: 'Missing required fields' });
    }
    try {
      const hashedPassword = await bcrypt.hash(password, 10);
  
      const newUser = await managers.create({
        first_name,
        last_name,
        email,
        password_hash: hashedPassword,
        designation,
        department,
        is_manager: true
      });
  
      res.status(200).json({ message: 'Manager created successfully', user: newUser, success : true });
    } catch (err) {
      res.status(500).json({ message: 'Error creating manager', error: err.message });
    }
}

const updateManager = async (req, res) => {
    try {
        const { managerId } = req.params;
        const { first_name, last_name, email, password, designation, department } = req.body;
        const hashedPassword = await bcrypt.hash(password, 10);
        await managers.update({
            first_name,
            last_name,
            email,
            password_hash: hashedPassword,
            designation,
            department
          }, { where: { manager_id: managerId } });
        res.json({ message: 'Manager updated successfully', success: true });
      } catch (err) {
        res.status(500).json({ message: 'Error updating manager', error: err.message });
      }
}

const getAllManagers = async (req, res) => {
    try {
      const allManagers = await managers.findAll({
        attributes: ['manager_id', 'firstName', 'lastName']
      });
      res.json({managers : allManagers, success: true});
    } catch (err) {
      res.status(500).json({ message: 'Error fetching managers', error: err.message });
    }
}

const getProfile = async (req, res) => {
    const {id, is_manager} = req.user;
    if (!is_manager) {
        return res.status(403).json({ message: 'Forbidden' });
    }
    try {
      const managerProfile = await managers.findByPk(id , {
        attributes: ['manager_id', 'firstName', 'lastName']
      });
      if (!managerProfile) {
        return res.status(404).json({ message: 'Manager not found' });
      }
      res.json({ profile : managerProfile, success: true});
    } catch (err) {
      res.status(500).json({ message: 'Error fetching manager', error: err.message });
    }
}

const getManager = async (req, res) => {
    try {
      const { managerId } = req.params;
      const manager = await managers.findByPk(managerId, {
        attributes: ['manager_id', 'first_name', 'last_name']
      });
      if (!manager) {
        return res.status(404).json({ message: 'Manager not found' });
      }
      res.json({ manager : manager, success: true });
    } catch (err) {
      res.status(500).json({ message: 'Error fetching manager', error: err.message });
    }
  }

  const assignRolesToManager = async (req, res) => {
    try {
      const { manager_id, roles } = req.body;
      if (!manager_id || !roles || !Array.isArray(roles)) {
        return res.status(400).json({
          message: 'Manager ID and an array of roles are required',
        });
      }
      const managerRoles = roles.map((role_id) => ({
        manager_id,
        role_id,
      }));
  
      // Transaction for atomic operation
      const transaction = await sequelize.transaction();
      try {
        await manager_role.bulkCreate(managerRoles, { transaction });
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
    getManagerPermissions,
    createManager,
    updateManager,
    getAllManagers,
    getProfile,
    getManager,
    assignRolesToManager
};
