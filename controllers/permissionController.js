const {permissions} = require('../models')
const getAllPermissions = async (req, res) => {
    try {
      const allPermissions = await permissions.findAll();
      res.json({permissions: allPermissions});
    } catch (err) {
      res.status(500).json({ message: 'Error fetching permissions', error: err.message });
    }
};

module.exports = {
    getAllPermissions
}