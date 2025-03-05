const {permissions} = require('../models')
const getAllPermissions = async (req, res) => {
    try {
      const allPermissions = await permissions.findAll({
        attributes: ['permission_id', 'permission_name'],
        order: [['permission_id', 'ASC']]
      });
      res.json({permissions: allPermissions, success: true});
    } catch (err) {
      res.status(500).json({ message: 'Error fetching permissions', error: err.message });
    }
};

module.exports = {
    getAllPermissions
}