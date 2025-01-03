const checkPermission = (permission) => {
    return (req, res, next) => {
      const { id, is_manager } = req.user;
  
      // Check if the user is a manager
      if (!is_manager) {
        return res.status(401).json({ message: 'Unauthorized' });
      }
  
      // Check if the user has the required permission
      const permissions = req.permissions || [];
      if (!permissions.includes(permission)) {
        return res.status(403).json({ message: 'Access Denied' });
      }
      
      next();
    };
  };
  
  module.exports = { checkPermission };
  