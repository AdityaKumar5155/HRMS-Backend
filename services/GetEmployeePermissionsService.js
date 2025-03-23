const {Roles, Employees, Employee_Roles, Permissions, Role_Permissions} = require('../models');
const GetEmployeePermissionsService = async (id) => {
    try {
        const employeePermissions = await Employees.findByPk(id, {
            attributes: [],
            include: [
                {
                    model: Roles,
                    attributes: ['role_name'], // Include role details if needed
                    through: {
                        model: Employee_Roles,
                        attributes: [], // Exclude through table attributes
                    },
                    include: [
                        {
                            model: Permissions,
                            attributes: ['permission_name'], // Fetch permission names
                            through: {
                                model: Role_Permissions,
                                attributes: [], // Exclude through table attributes
                            },
                        },
                    ],
                },
            ],
        });

        // Handle case where the employee or permissions are not found
        if (!employeePermissions) {
            return res.status(404).json({ message: 'Employee not found'});
        }

        // Extract permissions into an array of strings
        const permissionsArray = [
            ...new Set(
                employeePermissions.Roles?.flatMap((Role) =>
                    Role.Permissions.map((Perm) => Perm.permission_name)
                )
            ),
        ];
        return permissionsArray || [];
    } catch (e) {
        console.error('Error retrieving employee permissions:', e);
        throw e;
    }
}

module.exports = { GetEmployeePermissionsService };