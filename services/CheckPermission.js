const checkPermission = (req, res, permission) => {
    const {id, is_manager} = req.user;
    if (!is_manager) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    const permissions = req.permissions;
    if (!permissions.includes(permission)) {
        return res.status(403).json({ message: 'Access Denied' });
    }
    return id;
}

module.exports = { checkPermission };