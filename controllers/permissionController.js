const {Permissions} = require('../models')
const getAllPermissions = async (req, res) => {
    try {
      const allPermissions = await Permissions.findAll({
        attributes: ['id', 'name'],
        order: [['id', 'ASC']]
      });
      res.json({permissions: allPermissions, success: true});
    } catch (err) {
      res.status(500).json({ message: 'Error fetching permissions', error: err.message });
    }
};

module.exports = {
    getAllPermissions
}