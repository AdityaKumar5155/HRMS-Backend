const { Designations } = require('../models');

const getDepartmentDesignations = async (req, res) => {
    try {
        const departmentId = req.params.department;
        if (!departmentId) {
            return res.status(400).json({
                success: false,
                message: 'Department ID is required'
            });
        }
        const designations = await Designations.findAll({
            attributes: ['id', 'name'],
            where: { department_id: departmentId },
            order: [['name', 'ASC']]
        });

        return res.status(200).json({
            success: true,
            data: designations
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

module.exports = {
    getDepartmentDesignations
};
