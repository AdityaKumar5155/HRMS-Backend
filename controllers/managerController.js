const { PERMISSIONS } = require("../constants");
const { checkPermission } = require("../services/CheckPermission");
const { managers } = require("../models");

const getManagerPermissions = async (req, res) => {
    const id = checkPermission(req, res, PERMISSIONS.AUDIT_MANAGER)
    try {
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
    checkPermission(req, res, PERMISSIONS.CREATE_MANAGER)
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
  
      res.status(201).json({ message: 'Manager created successfully', user: newUser });
    } catch (err) {
      res.status(500).json({ message: 'Error creating manager', error: err.message });
    }
}

const updateManager = async (req, res) => {
    checkPermission(req, res, PERMISSIONS.UPDATE_MANAGER)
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
        res.json({ message: 'Manager updated successfully' });
      } catch (err) {
        res.status(500).json({ message: 'Error updating manager', error: err.message });
      }
}

const getAllManagers = async (req, res) => {
    checkPermission(req, res, PERMISSIONS.AUDIT_EMPLOYEE);
    try {
      const allManagers = await managers.findAll({
        attributes: ['manager_id', 'firstName', 'lastName']
      });
      res.json({managers : allManagers});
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
      res.json({ profile : managerProfile });
    } catch (err) {
      res.status(500).json({ message: 'Error fetching manager', error: err.message });
    }
}

const getManager = async (req, res) => {
    checkPermission(req, res, PERMISSIONS.AUDIT_MANAGER)
    try {
      const { managerId } = req.params;
      const manager = await managers.findByPk(managerId, {
        attributes: ['manager_id', 'first_name', 'last_name']
      });
      if (!manager) {
        return res.status(404).json({ message: 'Manager not found' });
      }
      res.json({ manager : manager });
    } catch (err) {
      res.status(500).json({ message: 'Error fetching manager', error: err.message });
    }
  }

module.exports = {
    getManagerPermissions,
    createManager,
    updateManager,
    getAllManagers,
    getProfile,
    getManager
};
