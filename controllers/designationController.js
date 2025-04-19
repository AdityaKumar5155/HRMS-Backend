const { Designations } = require('../models');

const getDepartmentDesignations = async (req, res) => {
    try {
        const departmentId = req?.params?.departmentId;
        if (!departmentId) {
            return res.status(400).json({
                success: false,
                message: 'Department ID is required'
            });
        }
        const designations = await Designations.findAll({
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

const addDesignationToDepartment = async (req, res) => {
    const departmentId = req?.params?.departmentId;
    const {name, description} = req.body;

    if (!name || !description || !departmentId){
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        });
    }

    try{
        await Designations.create({
            name: name,
            description: description,
            department_id: departmentId
        })

        return res.status(200).json({
            success: true,
            message: 'Designation created successfully'
        });

    } catch (error){
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
}

const updateDesignation = async (req, res) => {
    const designationId = req?.params?.designationId;
    const {name, description} = req.body;

    if (!name || !description || !designationId){
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        });
    }

    try{

        const updatedDesignation = await Designations.update(
            { name, description },
            { where: { id : designationId } }
        );

        if (updatedDesignation[0] === 0) {
            return res.status(404).json({
                success: false,
                message: 'Designation not found or no changes made'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Designation updated successfully'
        });

    } catch (error){
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
}

module.exports = {
    getDepartmentDesignations,
    addDesignationToDepartment,
    updateDesignation
};
