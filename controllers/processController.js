const { Processes } = require('../models');

const getDepartmentProcesses = async (req, res) => {
    try {
        const departmentId = req?.params?.departmentId;
        if (!departmentId) {
            return res.status(400).json({
                success: false,
                message: 'Department ID is required'
            });
        }
        const processes = await Processes.findAll({
            where: { department_id: departmentId },
            order: [['name', 'ASC']]
        });

        return res.status(200).json({
            success: true,
            data: processes
        });
    } catch (error) {
        console.error(error); 
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
};

const addProcessToDepartment = async (req, res) => {
    const departmentId = req?.params?.departmentId;
    const {name, description} = req.body;

    if (!name || !description || !departmentId){
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        });
    }

    try{
        await Processes.create({
            name: name,
            description: description,
            department_id: departmentId
        })

        return res.status(200).json({
            success: true,
            message: 'Process created successfully'
        });

    } catch (error){
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
}

const updateProcess = async (req, res) => {
    const processId = req?.params?.processId;
    const {name, description} = req.body;

    if (!name || !description || !processId){
        return res.status(400).json({
            success: false,
            message: 'All fields are required'
        });
    }

    try{

        const updatedProcess = await Processes.update(
            { name, description },
            { where: { id : processId } }
        );

        if (updatedProcess[0] === 0) {
            return res.status(404).json({
                success: false,
                message: 'Process not found or no changes made'
            });
        }

        return res.status(200).json({
            success: true,
            message: 'Process updated successfully'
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
    getDepartmentProcesses,
    addProcessToDepartment,
    updateProcess
};
