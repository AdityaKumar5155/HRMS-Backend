const {roles, managers, manager_role, permissions, role_permissions} = require('../models');
const getManagerPermissionsService = async (id) => {
    try {
        const managerPermissions = await managers.findByPk(id, {
            attributes: [],
            include: [
                {
                    model: roles,
                    attributes: ['role_name'], // Include role details if needed
                    through: {
                        model: manager_role,
                        attributes: [], // Exclude through table attributes
                    },
                    include: [
                        {
                            model: permissions,
                            attributes: ['permission_name'], // Fetch permission names
                            through: {
                                model: role_permissions,
                                attributes: [], // Exclude through table attributes
                            },
                        },
                    ],
                },
            ],
        });

        // Handle case where the manager or permissions are not found
        if (!managerPermissions) {
            return res.status(404).json({ message: 'Manager not found or no permissions assigned', id });
        }

        // Extract permissions into an array of strings
        const permissionsArray = [
            ...new Set(
                managerPermissions.roles?.flatMap((role) =>
                    role.permissions.map((perm) => perm.permission_name)
                ) || []
            ),
        ];
    
        return permissionsArray;
    } catch (e) {
        console.error('Error retrieving manager permissions:', e);
        throw e;
    }
}

module.exports = { getManagerPermissionsService };