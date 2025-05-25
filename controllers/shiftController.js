const checkType = require('../helpers/checkType');
const isTimeRangeWithinAnotherRange = require('../helpers/isTimeRangeWithinAnotherRange');
const isTimeValid = require('../helpers/isTimeValid');
const { Shifts, Processes, Departments, Batches, Batch_Breaks, sequelize, Employees, Branches} = require('../models');
const { Op } = require('sequelize');
const hasDuplicates = require('../utils/hasDuplicates');
const isTimeRangeOverlaps = require('../utils/isTimeRangeOverlaps');

const createShift = async (req, res) => {
    let transaction;
    try {
        const process_id = req?.params?.process_id;
        let { name, start, end, work_duration_minutes, personal_break_duration_minutes, batches } = req.body;

        // Validate required fields
        if (!(checkType(process_id, "string") && process_id.trim())) {
            return res.status(400).json({
                success: false,
                message: 'Process ID is required'
            });
        }

        // Check if process exists
        const process = await Processes.findByPk(process_id);
        if (!process) {
            return res.status(404).json({
                success: false,
                message: 'Process not found'
            });
        }

        // Validate all required fields
        if (!(checkType(name, "string") && name?.trim() && name?.trim()?.length <= 100)) {
            return res.status(400).json({
                success: false,
                message: 'Shift name is required and must be less than 100 characters'
            });
        }

        if (!(checkType(start, "string") && isTimeValid(start))) {
            return res.status(400).json({
                success: false,
                message: 'Valid start time is required'
            });
        }

        if (!(checkType(end, "string") && isTimeValid(end))) {
            return res.status(400).json({
                success: false,
                message: 'Valid end time is required'
            });
        }

        work_duration_minutes = parseInt(work_duration_minutes);

        if (!(checkType(work_duration_minutes, "number") && !isNaN(work_duration_minutes) && work_duration_minutes > 0)) {
            return res.status(400).json({
                success: false,
                message: 'Valid work duration is required'
            });
        }


        personal_break_duration_minutes = parseInt(personal_break_duration_minutes);

        if (!(checkType(personal_break_duration_minutes, "number") && !isNaN(personal_break_duration_minutes) && personal_break_duration_minutes >= 0)) {
            return res.status(400).json({
                success: false,
                message: 'Valid personal break duration is required'
            });
        }

        if (!(Array.isArray(batches) && batches.length > 0)) {
            return res.status(400).json({
                success: false,
                message: 'At least one batch is required'
            });
        }

        // Check for duplicate shift name
        const existingProcessShiftsSameName = await Shifts.findOne({
            where: {
                process_id: process_id,
                name: name
            }
        });
 
        if (existingProcessShiftsSameName) {
            return res.status(400).json({
                success: false,
                message: 'Shift name already exists for this process'
            });
        }

        // Validate shift times
        if (start === end) {
            return res.status(400).json({
                success: false,
                message: 'Start and end time cannot be the same for a shift'
            });
        }

        // Check for shift time overlaps
        const existingProcessShifts = await Shifts.findAll({
            where: { process_id }
        });

        if (isTimeRangeOverlaps([...existingProcessShifts, { start, end }], false)) {
            return res.status(400).json({
                success: false,
                message: 'Shift time overlaps with existing shift'
            });
        }

        // Validate batch structure
        for (const batch of batches) {
            if (!(checkType(batch?.name, "string") && batch?.name?.trim() && batch?.name?.trim().length <= 100) || !(Array.isArray(batch?.breaks))) {
                return res.status(400).json({
                    success: false,
                    message: 'Each batch must have a name (less than 100 characters) and an array of breaks'
                });
            }
        }

        // Check for duplicate batch names
        const batchNames = batches.map(batch => batch.name.trim());
        if (hasDuplicates(batchNames)) {
            return res.status(400).json({
                success: false,
                message: 'Batch names must be unique'
            });
        }

        // Validate breaks
        for (const batch of batches) {
            const { breaks } = batch;

            // Validate break structure
            for (const breakTime of breaks) {
                if (!(checkType(breakTime?.name, "string") && breakTime?.name?.trim() && breakTime?.name?.trim()?.length <= 100)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Each break must have a name (less than 100 characters)'
                    });
                }

                if (!(checkType(breakTime?.start, "string") && isTimeValid(breakTime.start))) {
                    return res.status(400).json({
                        success: false,
                        message: 'Each break must have a valid start time'
                    });
                }

                if (!(checkType(breakTime?.end, "string") && isTimeValid(breakTime.end))) {
                    return res.status(400).json({
                        success: false,
                        message: 'Each break must have a valid end time'
                    });
                }

                if (!((breakTime?.start !== breakTime?.end) && isTimeRangeWithinAnotherRange(breakTime?.start, breakTime?.end, start, end))) {
                    return res.status(400).json({
                        success: false,
                        message: 'Break start and end time cannot be the same and must be within the shift time'
                    });
                }
            }

            // Check for duplicate break names within batch
            const breakNames = breaks.map(breakTime => breakTime.name.trim());
            if (hasDuplicates(breakNames)) {
                return res.status(400).json({
                    success: false,
                    message: 'Break names must be unique within a batch'
                });
            }

            // Check for break time overlaps
            if (isTimeRangeOverlaps(breaks, false)) {
                return res.status(400).json({
                    success: false,
                    message: 'Break times cannot overlap within a batch'
                });
            }
        }

        // Start transaction
        transaction = await sequelize.transaction();

        // Create shift
        const shiftInsert = await Shifts.create({
            name: name.trim(),
            start,
            end,
            work_duration_minutes,
            personal_break_duration_minutes,
            process_id
        }, { transaction });

        // Create batches
        const batchesRowsToInsert = batches.map(batch => ({
            name: batch.name.trim(),
            shift_id: shiftInsert.id,
        }));

        const batchesInsert = await Batches.bulkCreate(batchesRowsToInsert, { transaction });

        if (batchesInsert.length !== batches.length) {
            throw new Error('Error while creating batches! Error code: 01');
        }

        // Create breaks
        const batchBreaksRowsToInsert = batches.map((batch, index) => {
            return batch.breaks.map((breakTime) => ({
                batch_id: batchesInsert[index].id,
                name: breakTime.name.trim(),
                start: breakTime.start,
                end: breakTime.end
            }));
        }).flat();

        const batchBreaksInsert = await Batch_Breaks.bulkCreate(batchBreaksRowsToInsert, { transaction });

        // Commit transaction
        try{
            await transaction.commit();
        } catch(err){
            throw new Error('Unable to create shift! Error code: 02');
        }
        return res.status(200).json({
            success: true,
            message: 'Shift created successfully',
            data: {
                shift: shiftInsert,
                batches: batchesInsert,
                batch_breaks: batchBreaksInsert
            }
        });

    } catch (error) {
        // Rollback transaction if it exists
        if (transaction) {
            await transaction.rollback();
        }

        console.error('Error creating shift:', error);
        if (typeCheck(error, "string")) {
            return res.status(500).json({
                success: false,
                message: error
            });
        }
        return res.status(500).json({
            success: false,
            message: 'Something went wrong while creating the shift'
        });
    }
};

const updateShift = async (req, res) => {
    let transaction;
    try {
        let shift_id = req?.params?.shift_id;
        const { name, start, end, work_duration_minutes, personal_break_duration_minutes, batches } = req.body;

        shift_id = parseInt(shift_id);
        if (!shift_id || isNaN(shift_id) || shift_id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid shift ID is required'
            });
        }

        const existingShift = await Shifts.findByPk(shift_id);
        if (!existingShift) {
            return res.status(404).json({
                success: false,
                message: 'Shift not found'
            });
        }

        const process_id = existingShift.process_id;

        if (!(checkType(name, "string") && name?.trim() && name?.trim()?.length <= 100)) {
            return res.status(400).json({
                success: false,
                message: 'Shift name is required and must be less than 100 characters'
            });
        }

        if (!(checkType(start, "string") && isTimeValid(start))) {
            return res.status(400).json({
                success: false,
                message: 'Valid start time is required'
            });
        }

        if (!(checkType(end, "string") && isTimeValid(end))) {
            return res.status(400).json({
                success: false,
                message: 'Valid end time is required'
            });
        }

        if (start === end) {
            return res.status(400).json({
                success: false,
                message: 'Start and end time cannot be the same for a shift'
            });
        }

        if (!(checkType(work_duration_minutes, "number") && work_duration_minutes > 0)) {
            return res.status(400).json({
                success: false,
                message: 'Valid work duration is required'
            });
        }

        if (!(checkType(personal_break_duration_minutes, "number") && personal_break_duration_minutes >= 0)) {
            return res.status(400).json({
                success: false,
                message: 'Valid personal break duration is required'
            });
        }

        if (!(Array.isArray(batches) && batches.length > 0)) {
            return res.status(400).json({
                success: false,
                message: 'At least one batch is required'
            });
        }

        const existingSameName = await Shifts.findOne({
            where: {
                process_id,
                name: name.trim(),
                id: { [Op.ne]: shift_id }
            }
        });

        if (existingSameName) {
            return res.status(400).json({
                success: false,
                message: 'Shift name already exists for this process'
            });
        }

        const existingProcessShifts = await Shifts.findAll({
            where: {
                process_id,
                id: { [Op.ne]: shift_id }
            }
        });

        if (isTimeRangeOverlaps([...existingProcessShifts, { start, end }], false)) {
            return res.status(400).json({
                success: false,
                message: 'Shift time overlaps with existing shift'
            });
        }

        for (const batch of batches) {
            if (!(checkType(batch?.name, "string") && batch?.name?.trim() && batch?.name?.trim().length <= 100) || !(Array.isArray(batch?.breaks))) {
                return res.status(400).json({
                    success: false,
                    message: 'Each batch must have a name (less than 100 characters) and an array of breaks'
                });
            }
        }

        const batchNames = batches.map(batch => batch.name.trim());
        if (hasDuplicates(batchNames)) {
            return res.status(400).json({
                success: false,
                message: 'Batch names must be unique'
            });
        }

        for (const batch of batches) {
            const { breaks } = batch;

            for (const breakTime of breaks) {
                if (!(checkType(breakTime?.name, "string") && breakTime?.name?.trim() && breakTime?.name?.trim()?.length <= 100)) {
                    return res.status(400).json({
                        success: false,
                        message: 'Each break must have a name (less than 100 characters)'
                    });
                }

                if (!(checkType(breakTime?.start, "string") && isTimeValid(breakTime.start))) {
                    return res.status(400).json({
                        success: false,
                        message: 'Each break must have a valid start time'
                    });
                }

                if (!(checkType(breakTime?.end, "string") && isTimeValid(breakTime.end))) {
                    return res.status(400).json({
                        success: false,
                        message: 'Each break must have a valid end time'
                    });
                }

                if (!((breakTime?.start !== breakTime?.end) && isTimeRangeWithinAnotherRange(breakTime?.start, breakTime?.end, start, end))) {
                    return res.status(400).json({
                        success: false,
                        message: 'Break start and end time cannot be the same and must be within the shift time'
                    });
                }
            }

            const breakNames = breaks.map(b => b.name.trim());
            if (hasDuplicates(breakNames)) {
                return res.status(400).json({
                    success: false,
                    message: 'Break names must be unique within a batch'
                });
            }

            if (isTimeRangeOverlaps(breaks, false)) {
                return res.status(400).json({
                    success: false,
                    message: 'Break times cannot overlap within a batch'
                });
            }
        }

        transaction = await sequelize.transaction();

        try {
            await existingShift.update({
                name: name.trim(),
                start,
                end,
                work_duration_minutes,
                personal_break_duration_minutes
            }, { transaction });

            const existingBatches = await Batches.findAll({
                where: { shift_id },
                include: [Batch_Breaks],
                transaction
            });

            const existingBatchMap = new Map(existingBatches.map(b => [b.id, b]));
            const createdBatchIds = [];

            for (const batch of batches) {
                let batchId = batch.id;

                if (batchId) {
                    const existingBatch = existingBatchMap.get(batchId);
                    if (!existingBatch || existingBatch.shift_id !== shift_id) {
                        return res.status(400).json({
                            success: false,
                            message: `Invalid or unauthorized batch ID: ${batchId}`
                        });
                    }

                    await Batches.update(
                        { name: batch.name.trim() },
                        { where: { id: batchId, shift_id }, transaction }
                    );
                } else {
                    const newBatch = await Batches.create(
                        { name: batch.name.trim(), shift_id },
                        { transaction }
                    );
                    batchId = newBatch.id;
                    batch.id = batchId;
                    createdBatchIds.push(batchId);
                }

                const existingBreaks = existingBatchMap.get(batchId)?.Batch_Breaks || [];
                const existingBreakMap = new Map(existingBreaks.map(b => [b.id, b]));
                const createdBreakIds = [];
                const incomingBreakIds = batch.breaks.filter(b => b.id).map(b => b.id);

                for (const brk of batch.breaks) {
                    if (brk.id) {
                        const existingBreak = existingBreakMap.get(brk.id);

                        if (!existingBreak || existingBreak.batch_id !== batchId) {
                            return res.status(400).json({
                                success: false,
                                message: `Invalid or unauthorized break ID: ${brk.id}`
                            });
                        }

                        await Batch_Breaks.update({
                            name: brk.name.trim(),
                            start: brk.start,
                            end: brk.end
                        }, {
                            where: { id: brk.id, batch_id: batchId },
                            transaction
                        });
                    } else {
                        const createdBreak = await Batch_Breaks.create({
                            batch_id: batchId,
                            name: brk.name.trim(),
                            start: brk.start,
                            end: brk.end
                        }, { transaction });

                        createdBreakIds.push(createdBreak.id);
                    }
                }

                const allIncomingBreakIds = [...incomingBreakIds, ...createdBreakIds];
                const breaksToDelete = [...existingBreakMap.keys()]
                    .filter(id => !allIncomingBreakIds.includes(id));
                if (breaksToDelete.length) {
                    await Batch_Breaks.destroy({
                        where: { id: breaksToDelete },
                        transaction
                    });
                }
            }

            const incomingBatchIds = [
                ...batches.filter(b => b.id).map(b => b.id),
                ...createdBatchIds
            ];

            const batchesToDelete = [...existingBatchMap.keys()]
                .filter(id => !incomingBatchIds.includes(id));

            if (batchesToDelete.length) {
                await Batch_Breaks.destroy({
                    where: { batch_id: batchesToDelete },
                    transaction
                });
                await Batches.destroy({
                    where: { id: batchesToDelete },
                    transaction
                });
            }

            await transaction.commit();

            return res.status(200).json({
                success: true,
                message: 'Shift updated successfully'
            });

        } catch (error) {
            if (transaction) await transaction.rollback();
            throw error;
        }

    } catch (error) {
        console.error('Error updating shift:', error);
        if (transaction) await transaction.rollback();

        if (typeof error === 'string') {
            return res.status(400).json({ success: false, message: error });
        }

        return res.status(500).json({
            success: false,
            message: typeof error === 'string' ? error : 'Something went wrong while updating the shift'
        });
    }
};

const getShifts = async (req, res) => {
    const process_id = req?.params?.process_id;
    if (!(process_id && checkType(process_id, "string"))) {
        return res.status(400).json({
            success: false,
            message: 'Process ID is required'
        });
    }
    try {
        //Check for existence of process_id
        const process = await Processes.findOne({
            where: {
                id: process_id
            }
        });
        if (!process) {
            return res.status(404).json({
                success: false,
                message: 'Process not found'
            });
        }
        //Fetch all shifts for the process_id
        const shifts = await Shifts.findAll({
            where: {
                process_id: process_id
            }
        });

        if (!shifts) {
            return res.status(404).json({
                success: false,
                message: 'No shifts found'
            });
        }
        return res.status(200).json({
            success: true,
            data: shifts
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
}

const getShift = async (req, res) => {
    try {
        let shift_id = req?.params?.shift_id;

        // Validate shift_id
        shift_id = parseInt(shift_id);
        if (!shift_id || isNaN(shift_id) || shift_id <= 0) {
            return res.status(400).json({
                success: false,
                message: 'Valid shift ID is required'
            });
        }

        // Fetch the shift with batches and their breaks
        const shift = await Shifts.findByPk(shift_id, {
          include: [
            {
              model: Batches,
              include: [
                {
                  model: Batch_Breaks,
                },
              ],
            },
            {
              model: Processes,
              include: [
                {
                  model: Departments,
                  attributes: ['id'], // or 'department_id' if aliased
                },
              ],
            },
          ],
          order: [
            ['id', 'ASC'],
            [Batches, 'id', 'ASC'],
            [Batches, Batch_Breaks, 'id', 'ASC']
          ],
        });

        if (!shift) {
            return res.status(404).json({
                success: false,
                message: 'Shift not found'
            });
        }

        console.log('Shift:', shift);

        // Structure the response data
        const formattedShift = {
            id: shift.id,
            process_id: shift.process_id,
            department_id: shift.Process.Department.id,
            name: shift.name,
            start: shift.start,
            end: shift.end,
            work_duration_minutes: shift.work_duration_minutes,
            personal_break_duration_minutes: shift.personal_break_duration_minutes,
            is_active: shift.is_active,
            createdAt: shift.createdAt,
            updatedAt: shift.updatedAt,
            batches: (shift.Batches || []).map(batch => ({
                id: batch.id,
                name: batch.name,
                createdAt: batch.createdAt,
                updatedAt: batch.updatedAt,
                breaks: (batch.Batch_Breaks || []).map(brk => ({
                    id: brk.id,
                    name: brk.name,
                    start: brk.start,
                    end: brk.end,
                    createdAt: brk.createdAt,
                    updatedAt: brk.updatedAt
                }))
            }))
        };

        return res.status(200).json({
            success: true,
            data: formattedShift
        });

    } catch (error) {
        console.error('Error fetching shift:', error);

        if (typeof error === 'string') {
            return res.status(500).json({
                success: false,
                message: error
            })
        }

        return res.status(500).json({
            success: false,
            message: 'Something went wrong while fetching the shift'
        });
    }
};

const deleteShift = async (req, res) => {
    let shift_id = req?.params?.shift_id;

    shift_id = parseInt(shift_id);
    if (isNaN(shift_id) || shift_id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Valid shift ID is required'
        });
    }

    try {
        //Check if shift exists
        const shift = await Shifts.findOne({
            where: {
                id: shift_id
            }
        });

        if (!shift) {
            return res.status(404).json({
                success: false,
                message: 'Shift not found'
            });
        }

        await shift.destroy();

        return res.status(200).json({
            success: true,
            message: 'Shift deleted successfully'
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
}

const getShiftSchedulingEmployees = async (req, res) => {
    try{
        const employees = await Employees.findAll({
            include: [
                {
                    model: Batches,
                    attributes: ['id', 'name'],
                },
                {
                    model: Shifts,
                    attributes: ['id', 'name']
                },
                {
                    model: Processes,
                    attributes: ['id', 'name']
                },
                {
                    model: Departments,
                    attributes: ['id', 'name']
                },
                {
                    model: Branches,
                    attributes: ['id', 'name']
                }
            ]
        })

        const formattedEmployees = employees.map(employee => ({
            id: employee.id,
            first_name: employee.first_name,
            last_name: employee.last_name,
            batch_id: employee?.Batch?.id,
            batch_name: employee?.Batch?.name,
            shift_id: employee?.Shift?.id,
            shift_name: employee?.Shift?.name,
            process_id: employee?.Process?.id,
            process_name: employee?.Process?.name,
            department_id: employee?.Department?.id,
            department_name: employee?.Department?.name,
            branch_id: employee?.Branch?.id,
            branch_name: employee?.Branch?.name,
        }))

        return res.status(200).json({
            success: true,
            data: formattedEmployees
        })
    } catch(error){
        console.error(error);
    }
}

const getShiftBatches = async (req, res) => {
    let shift_id = req?.params?.shift_id;
    shift_id = parseInt(shift_id);
    if (isNaN(shift_id) || shift_id <= 0) {
        return res.status(400).json({
            success: false,
            message: 'Valid shift ID is required'
        });
    }
    try {
        //Check for existence of shift_id
        const shift = await Shifts.findOne({
            where: {
                id: shift_id
            }
        });
        if (!shift) {
            return res.status(404).json({
                success: false,
                message: 'Shift not found'
            });
        }
        //Fetch all batches for the shift_id
        const batches = await Batches.findAll({
            attributes: ['id', 'name'],
            where: {
                shift_id: shift_id
            }
        });

        if (!batches) {
            return res.status(404).json({
                success: false,
                message: 'No batches found'
            });
        }
        return res.status(200).json({
            success: true,
            data: batches
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        });
    }
}

const disableShift = async (req, res) => {
    let transaction;
    try {
        const shift_id = parseInt(req?.params?.shift_id);
        if (!(!isNaN(shift_id) && shift_id > 0)) {
            return res.status(400).json({
                success: false,
                message: 'Valid Shift ID is required'
            })
        }
        const shift = await Shifts.findByPk(shift_id);
        if (!shift) {
            return res.status(404).json({
                success: false,
                message: 'Shift not found'
            })
        }
        const isShiftActive = shift?.is_active;
        if (!isShiftActive) {
            return res.status(400).json({
                success: false,
                message: 'Shift is already inactive'
            })
        }
        transaction = await sequelize.transaction();
        await Shifts.update({ is_active: false },{
            where: {
                id: shift_id
            },
            transaction: transaction
        })
        try{
            await transaction.commit();
        } catch (error){
            throw new Error("Error while saving shift");
        }
        return res.status(200).json({
            success: true,
            message: 'Shift has been disabled'
        })
    } catch (error) {
        if (transaction){
            await transaction.rollback();
        }
        console.error(error);
        return res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        })
    }
}

const enableShift = async (req, res) => {
    let transaction;
    try{
        const shift_id = parseInt(req?.params?.shift_id);
        if (!(!isNaN(shift_id) && shift_id > 0)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid shift id'
            })
        }
        const shift = await Shifts.findByPk(shift_id);
        if (!shift) {
            return res.status(404).json({
                success: false,
                message: 'Shift not found'
            })
        }
        const isShiftActive = shift?.is_active;
        if (isShiftActive) {
            return res.status(400).json({
                success: false,
                message: 'Shift is already active'
            })
        }
        const transaction = await sequelize.transaction();
        await Shifts.update({ is_active: true },{
            where: { id: shift_id },
            transaction: transaction
        })
        try{
            await transaction.commit();
        } catch (error){
            throw new Error("Error while saving shift");
        }

        return res.status(200).json({
            success: true,
            message: 'Shift has been enabled'
        })

    } catch (error){
        if (transaction){
            await transaction.rollback();
        }
        console.error(error);
        res.status(500).json({
            success: false,
            message: 'Internal Server Error'
        })
    }
}
module.exports = {
    createShift,
    updateShift,
    getShifts,
    getShift,
    deleteShift,
    getShiftSchedulingEmployees,
    getShiftBatches,
    disableShift,
    enableShift
}