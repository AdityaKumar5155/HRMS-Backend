const checkPermission = (permission) => {
    return (req, res, next) => {
      const {is_superadmin} = req.user;
      // Check if the user has the required permission
      const permissions = req.permissions || [];
      if (!is_superadmin && !permissions.includes(permission)) {
        return res.status(403).json({ message: 'Access Denied' });
      }
      next();
    };
  };
  
  module.exports = { checkPermission };
  