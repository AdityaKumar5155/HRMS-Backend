const { Attendances,
        Attendance_Events,
        sequelize,
        Attendance_Validation_Docs,
        Employees,
        Departments,
        Branches,
        Processes,
        Shifts,
        Batches,
        Batch_Breaks
    } = require('../models');
const checkType = require('../helpers/checkType');
const getCurrentISTTime = require('../helpers/getCurrentISTTime');
const isWithinTimeRange = require('../helpers/isWithinTimeRange');
const secondsToHHMMSS = require('../helpers/secondsToTime');
const isTimeValid = require('../helpers/isTimeValid');
const sumOfAllTimeRange = require('../helpers/sumOfAllTimeRange');
const { ATTENDANCE_EVENTS } = require('../constants');
const getCurrentUTCTime = require('../helpers/getCurrentUTCTime');
const timestampToTime = require('../helpers/timestampToTime');
const subtractTimes = require('../helpers/subtractTimes');
const { isTime1GreaterThanTime2 } = require('../helpers/isTime1GreaterThanTime2');
const sumBreakTime = require('../helpers/sumBreakTime');
const addTimes = require('../helpers/addTimes');
const durationBetweenTimestamps = require('../helpers/durationBetweenTimestamps');
const getCurrentUTCTimestamp = require('../helpers/getCurrentUTCTimestamp');
const checkIn = async (req, res) => {
    let transaction;
    try{
        const employeeId = req?.user?.id;
        const { selfie_doc } = req.body;
        if (!(checkType(selfie_doc, "string") && selfie_doc.trim())) {
            return res.status(400).json({
                message: "Please upload a selfie document",
            })
        }

        const employee = await Employees.findByPk(employeeId,{
            include: [
                {
                    model: Shifts
                },
                {
                    model: Batches,
                    include: [
                        {
                            model: Batch_Breaks
                        }
                    ]
                },
                {
                    model: Departments
                },
                {
                    model: Processes
                },
                {
                    model: Branches
                }
            ]
        })

        if (!employee){
            return res.status(404).json({
                message: "Employee not found",
            })
        }
        console.log(employee)
        const isEmployeeAlreadyCheckedIn = employee?.checked_in;
        if (isEmployeeAlreadyCheckedIn) {
            return res.status(400).json({
                message: "Employee is already checked in",
            })
        }

        const shiftStart = employee?.Shift?.start;
        const shiftEnd = employee?.Shift?.end;
        const currentTime = getCurrentISTTime();

        if (!isWithinTimeRange(currentTime, shiftStart, shiftEnd)) {
            return res.status(400).json({
                message: "Shift has not yet started",
            })
        }

        const trimmedSelfieDoc = selfie_doc.trim();

        const allotedWorkDurationSeconds = employee?.Shift?.work_duration_minutes * 60;
        const alloted_work_time = secondsToHHMMSS(allotedWorkDurationSeconds);
        if (!isTimeValid(alloted_work_time)){
            throw new Error("Invalid Work Time");
        }

        const allotedPersonalBreakDurationSeconds = employee?.Shift?.personal_break_duration_minutes * 60;
        const alloted_personal_break_time = secondsToHHMMSS(allotedPersonalBreakDurationSeconds);
        if (!isTimeValid(alloted_personal_break_time)){
            throw new Error("Invalid Personal Break Time");
        }
        const alloted_official_break_time = sumOfAllTimeRange(employee?.Batch?.Batch_Breaks);
        if (!isTimeValid(alloted_official_break_time)){
            throw new Error("Invalid Official Break Time");
        }

        transaction = await sequelize.transaction()

        

        const attendance = await Attendances.create({
            employee_id: employeeId,
            shift_id: employee.Shift.id,
            batch_id: employee.Batch.id,
            department_id: employee.Department.id,
            process_id: employee.Process.id,
            branch_id: employee.Branch.id,
            alloted_work_time: alloted_work_time,
            alloted_official_break_time: alloted_official_break_time,
            alloted_personal_break_time: alloted_personal_break_time
        }, { transaction })

        const attendanceId = attendance?.id;

        const attendanceEvent = await Attendance_Events.create({
            attendance_id: attendanceId,
            event_type: ATTENDANCE_EVENTS.CHECK_IN,
            event_name: "CHECK IN"
        }, { transaction });

        const attendanceEventId = attendanceEvent?.id;

        const attendanceValidationDoc = await Attendance_Validation_Docs.create({
            attendance_event_id: attendanceEventId,
            validation_doc: trimmedSelfieDoc
        }, { transaction });
        
        await Employees.update({ checked_in: true },{
            where: { id: employeeId },
            transaction
        })

        try{
            await transaction.commit()
        } catch (error) {
            throw new Error("Error Saving Attendance Record")
        }

        const dataToReturn = {
            attendance: attendance,
            attendanceValidationDoc: attendanceValidationDoc
        }

        return res.status(200).json({
            message: "Attendance marked successfully",
            success: true,
            data: dataToReturn
        })
        
    } catch (error){
        if (transaction){
            await transaction.rollback()
        } 
        console.error(error);
        res.status(500).json({ message: 'Something Went Wrong!' });
    }
}

const startPersonalBreak = async (req, res) => {
    let transaction;
    try{
        const employeeId = req?.user?.id;
        if (!employeeId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const { break_name } = req.body;
        if (!(checkType(break_name, "string") && break_name.trim())) {
            return res.status(400).json({ message: 'Break name is required' }); 
        }

        const employee = await Employees.findByPk(employeeId);

        if (!employee){
            return res.status(404).json({ message: 'Employee not found' });
        }

        const isEmployeeCheckedIn = employee?.checked_in;
        if (!isEmployeeCheckedIn) {
            return res.status(400).json({ message: 'Break cannot be started if employee is not checked in' });
        }

        const isEmployeeInBreak = employee?.in_break;
        if (isEmployeeInBreak) {
            return res.status(400).json({ message: 'Employee is already in a break' });
        }

        const trimmedBreakName = break_name.trim();
        transaction = await sequelize.transaction();

        const attendance = await Attendances.findOne({
            where: {
                employee_id: employeeId,
                checked_out: false
            }
        });

        const attendanceId = attendance?.id;

        const attendanceUpdate = await Attendances.update({
            on_break: true,
            is_working: false
        }, { where: {
            id: attendanceId
        }, transaction })

        const breakEvent = await Attendance_Events.create({
            attendance_id: attendanceId,
            event_name: trimmedBreakName,
            event_type: ATTENDANCE_EVENTS.PERSONAL_BREAK_START,
        }, { transaction });

        await Employees.update({ in_break: true }, {
            where: { id: employeeId },
            transaction
        })

        try{
            await transaction.commit()
        } catch (error) {
            throw new Error("Error Saving Attendance Record")
        }

        const dataToReturn = {
            breakEvent: breakEvent
        }

        return res.status(200).json({
            message: 'Break started successfully',
            data: dataToReturn,
            success: true
        })

    } catch (err) {
        if (transaction) {
            await transaction.rollback();
        }
        console.error(err);
        res.status(500).json({ message: 'Something Went Wrong!' });
    }
}

const startOfficialBreak = async (req, res) => {
    let transaction;
    try{
        const employeeId = req?.user?.id;
        if (!employeeId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }

        const employee = await Employees.findByPk(employeeId,{
            include: [
                {
                    model: Batches,
                    include: [
                        {
                            model: Batch_Breaks
                        }
                    ]
                }
            ]
        });

        if (!employee){
            return res.status(404).json({ message: 'Employee not found' });
        }

        const isEmployeeCheckedIn = employee?.checked_in;
        if (!isEmployeeCheckedIn) {
            return res.status(400).json({ message: 'Break cannot be started if employee is not checked in' });
        }

        const isEmployeeInBreak = employee?.in_break;
        if (isEmployeeInBreak) {
            return res.status(400).json({ message: 'Employee is already in a break' });
        }

        const batchBreaks = employee?.Batch?.Batch_Breaks || [];
        let breakName = null;
        const currentISTTime = getCurrentISTTime();
        for (const batchBreak of batchBreaks) {
            const breakStart = batchBreak?.start;
            const breakEnd = batchBreak?.end;
            if (isWithinTimeRange(currentISTTime, breakStart, breakEnd)) {
                breakName = batchBreak.name;
                break;
            }
        }

        if (!breakName) {
            return res.status(400).json({ message: 'No break found for the current time'})
        }

        transaction = await sequelize.transaction();

        const attendance = await Attendances.findOne({
            where: {
                employee_id: employeeId,
                checked_out: false
            }
        });

        const attendanceId = attendance?.id;

        const attendanceUpdate = await Attendances.update({
            on_break: true,
            is_working: false,
        }, { where: {
            id: attendanceId
        } })

        const breakEvent = await Attendance_Events.create({
            attendance_id: attendanceId,
            event_name: breakName,
            event_type: ATTENDANCE_EVENTS.OFFICIAL_BREAK_START,
        }, { transaction });

        await Employees.update({ in_break: true }, {
            where: { id: employeeId },
            transaction
        })

        try{
            await transaction.commit()
        } catch (error) {
            throw new Error("Error Saving Attendance Record")
        }

        const dataToReturn = {
            breakEvent: breakEvent
        }

        return res.status(200).json({
            message: 'Break started successfully',
            data: dataToReturn,
            success: true
        })

    } catch (err) {
        if (transaction) {
            await transaction.rollback();
        }
        console.error(err);
        res.status(500).json({ message: 'Something Went Wrong!' });
    }
}

const endPersonalBreak = async (req, res) => {
    let transaction;
    try {
        const employeeId = req?.user?.id;
        if (!employeeId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const employee = await Employees.findByPk(employeeId);
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        const isEmployeeInBreak = employee?.in_break;

        if (!isEmployeeInBreak) {
            return res.status(400).json({ message: 'Employee is not in a break' });
        }

        transaction = await sequelize.transaction();

        const attendance = await Attendances.findOne({
            where: {
                employee_id: employeeId,
                checked_out: false
            }
        });

        const attendanceId = attendance?.id;

        const attendanceUpdate = await Attendances.update({
            on_break: false,
            is_working: true,
        }, { where: {
            id: attendanceId
        } })

        const breakEvent = await Attendance_Events.create({
            attendance_id: attendanceId,
            event_name: 'PERSONAL BREAK END',
            event_type: ATTENDANCE_EVENTS.PERSONAL_BREAK_END,
        }, { transaction });

        await Employees.update({ in_break: false }, {
            where: { id: employeeId },
            transaction
        })

        try{
            await transaction.commit()
        } catch (error) {
            throw new Error("Error Saving Attendance Record")
        }

        const dataToReturn = {
            breakEvent: breakEvent
        }

        return res.status(200).json({
            data: dataToReturn,
            message: 'Personal break ended successfully',
            success: true
        });
        
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Something Went Wrong!' });
    }
}

const endOfficialBreak = async (req, res) => {
    let transaction;
    try {
        const employeeId = req?.user?.id;
        if (!employeeId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const employee = await Employees.findByPk(employeeId,{
            include: [
                {
                    model: Batches,
                    include: [
                        {
                            model: Batch_Breaks
                        }
                    ]
                }
            ]
        });
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }

        const isEmployeeInBreak = employee?.in_break;

        if (!isEmployeeInBreak) {
            return res.status(400).json({ message: 'Employee is not in a break' });
        }

        transaction = await sequelize.transaction();

        const attendance = await Attendances.findOne({
            where: {
                employee_id: employeeId,
                checked_out: false
            }
        });

        const attendanceId = attendance?.id;

        const attendanceUpdate = await Attendances.update({
            on_break: false,
            is_working: true,
        }, { where: {
            id: attendanceId
        } })

        const breakEvent = await Attendance_Events.create({
            attendance_id: attendanceId,
            event_name: 'OFFICIAL BREAK END',
            event_type: ATTENDANCE_EVENTS.OFFICIAL_BREAK_END,
        }, { transaction });

        await Employees.update({ in_break: false }, {
            where: { id: employeeId },
            transaction
        })

        try{
            await transaction.commit()
        } catch (error) {
            throw new Error("Error Saving Attendance Record")
        }

        const dataToReturn = {
            breakEvent: breakEvent
        }

        return res.status(200).json({
            data: dataToReturn,
            message: 'Personal break ended successfully',
            success: true
        });
        
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Something Went Wrong!' });
    }
}

const checkOut = async (req, res) => {
    let transaction;
    try {
        const employeeId = req?.user?.id;
        if (!employeeId) {
            return res.status(401).json({ message: 'Unauthorized' });
        }
        const employee = await Employees.findByPk(employeeId);
        if (!employee) {
            return res.status(404).json({ message: 'Employee not found' });
        }
        const isEmployeeCheckedIn = employee?.checked_in;
        if (!isEmployeeCheckedIn) {
            res.status(400).json({
                message: 'Employee is not checked in',
            })
        }
        const isEmployeeInBreak = employee?.in_break;
        if (isEmployeeInBreak){
            return res.status(400).json({ message: 'Employee is in a break' });
        }
        transaction = await sequelize.transaction();

        const currentUTCTime = getCurrentUTCTime();
        const attendance = await Attendances.findOne({
            where: {
                employee_id: employeeId,
                checked_out: false
            },
            include: [
                {
                    model: Attendance_Events
                }
            ]
        })

        if (!attendance) {
            return res.status(400).json({ message: 'Employee is not checked in' });
        }

        const attendanceEvents = attendance?.Attendance_Events;
        const breakEvents = attendanceEvents?.slice(1);

        const personalBreakTime = sumBreakTime(breakEvents, "PERSONAL_BREAK");
        const officialBreakTime = sumBreakTime(breakEvents, "OFFICIAL_BREAK");
        const totalBreakTime = addTimes(personalBreakTime, officialBreakTime);

        const checkInTime = attendance?.createdAt;
        console.log(checkInTime)
        console.log(currentUTCTime)
        const checkedInTime = durationBetweenTimestamps(getCurrentUTCTimestamp(), checkInTime);
        console.log(checkedInTime);
        const workTime = subtractTimes(checkedInTime, totalBreakTime);
        console.log("Work Time: ", workTime);
        console.log("Personal Break Time: ", personalBreakTime);
        console.log("Official Break Time: ", officialBreakTime);
        console.log("Total Break Time: ", totalBreakTime);

        console.log(workTime)
        const allotedWorkTime = attendance?.alloted_work_time;
        const doesEmployeeCompletedWorkTime = isTime1GreaterThanTime2(workTime, allotedWorkTime);
        if (!doesEmployeeCompletedWorkTime) {
            return res.status(400).json({ message: 'Employee has not completed their work time'})
        }
        const attendanceId = attendance?.id;

        const updateAttendance = await Attendances.update({
            checked_out: true,
            is_working: false,
            work_time: workTime,
            personal_break_time: personalBreakTime,
            official_break_time: officialBreakTime,
            total_break_time: totalBreakTime
        }, {
            where: {
                id: attendanceId
            },
            transaction
        })
        const attendanceEvent = await Attendance_Events.create({
            attendance_id: attendanceId,
            event_type: ATTENDANCE_EVENTS.CHECK_OUT,
            event_name: 'CHECK OUT'
        },{ transaction })

        await Employees.update({
            checked_in: false
        }, { where: { id: employeeId }, transaction })

        try{
            await transaction.commit();
        } catch (error){
            throw new Error("Error while saving changes to attendance event")
        }

        const dataToReturn = {
            attendanceEvent: attendanceEvent
        }

        return res.status(200).json({
            data: dataToReturn,
            success: true,
            message: 'Checkout successfull'
        });


    } catch (error){
        if (transaction){
            await transaction.rollback();
        }
        console.error(error);
        res.status(500).json({
            message: 'Something Went Wrong',
        })

    }
}

const getAllAttendanceRecords = async (req, res) => {
    try {
        const attendanceRecords = await Attendances.findAll({
            include: [
                {
                    model: Employees,
                    attributes: ['id', 'first_name', 'last_name'],
                },
                {
                    model: Branches,
                    attributes: ['id', 'name'],
                },
                {
                    model: Departments,
                    attributes: ['id', 'name'],
                },
                {
                    model: Processes,
                    attributes: ['id', 'name'],
                },
                {
                    model: Shifts,
                    attributes: ['id', 'name']
                },
                {
                    model: Batches,
                    attributes: ['id', 'name']
                }
            ]
        });

        const formattedAttendances = attendanceRecords.map((attendance) => ({
            id: attendance.id,
            employee_id: attendance?.employee_id,
            employee_first_name: attendance?.Employee?.first_name,
            employee_last_name: attendance?.Employee?.last_name,
            branch_id: attendance?.Branch?.id,
            branch_name: attendance?.Branch?.name,
            department_id: attendance?.Department?.id,
            department_name: attendance?.Department?.name,
            process_id: attendance?.Process?.id,
            process_name: attendance?.Process?.name,
            shift_id: attendance?.Shift?.id,
            shift_name: attendance?.Shift?.name,
            batch_id: attendance?.Batch?.id,
            batch_name: attendance?.Batch?.name,
            alloted_work_time: attendance?.alloted_work_time,
            alloted_official_break_time: attendance?.alloted_official_break_time,
            alloted_personal_break_time: attendance?.alloted_personal_break_time,
            total_checked_in_time: attendance?.total_checked_in_time,
            work_time: attendance?.work_time,
            official_break_time: attendance?.official_break_time,
            personal_break_time: attendance?.personal_break_time,
            total_break_time: attendance?.total_break_time,
            is_working: attendance?.is_working,
            on_break: attendance?.on_break,
            checked_out: attendance?.checked_out,
            is_present: attendance?.is_present,
            is_halftime: attendance?.is_halftime,
            is_absent: attendance?.is_absent,
            checked_in_at: attendance?.created_at_formatted_ist,
        }))

        console.log(formattedAttendances);

        res.status(200).json({
            message: 'Attendance records retrieved successfully',
            data: formattedAttendances,
            success: true
        });
    } catch (error){
        console.error(error);
        res.status(500).json({
            message: 'Something Went Wrong',
        })
    }
}

const getEmployeeAttendanceRecords = async (req, res) => {
    try {
        const employeeId = req.user.id;
        const attendanceRecords = await Attendances.findAll({
            where: {
                id: employeeId
            },
            include: [
                {
                    model: Employees,
                    attributes: ['id', 'first_name', 'last_name'],
                },
                {
                    model: Branches,
                    attributes: ['id', 'name'],
                },
                {
                    model: Departments,
                    attributes: ['id', 'name'],
                },
                {
                    model: Processes,
                    attributes: ['id', 'name'],
                },
                {
                    model: Shifts,
                    attributes: ['id', 'name']
                },
                {
                    model: Batches,
                    attributes: ['id', 'name']
                }
            ]
        });

        const formattedAttendances = attendanceRecords.map((attendance) => ({
            id: attendance.id,
            employee_id: attendance?.employee_id,
            employee_first_name: attendance?.Employee?.first_name,
            employee_last_name: attendance?.Employee?.last_name,
            branch_id: attendance?.Branch?.id,
            branch_name: attendance?.Branch?.name,
            department_id: attendance?.Department?.id,
            department_name: attendance?.Department?.name,
            process_id: attendance?.Process?.id,
            process_name: attendance?.Process?.name,
            shift_id: attendance?.Shift?.id,
            shift_name: attendance?.Shift?.name,
            batch_id: attendance?.Batch?.id,
            batch_name: attendance?.Batch?.name,
            alloted_work_time: attendance?.alloted_work_time,
            alloted_official_break_time: attendance?.alloted_official_break_time,
            alloted_personal_break_time: attendance?.alloted_personal_break_time,
            total_checked_in_time: attendance?.total_checked_in_time,
            work_time: attendance?.work_time,
            official_break_time: attendance?.official_break_time,
            personal_break_time: attendance?.personal_break_time,
            total_break_time: attendance?.total_break_time,
            is_working: attendance?.is_working,
            on_break: attendance?.on_break,
            checked_out: attendance?.checked_out,
            is_present: attendance?.is_present,
            is_halftime: attendance?.is_halftime,
            is_absent: attendance?.is_absent,
            checked_in_at: attendance?.created_at_formatted_ist,
        }))

        console.log(formattedAttendances);

        res.status(200).json({
            message: 'Attendance records retrieved successfully',
            data: formattedAttendances,
            success: true
        });
    } catch (error){
        console.error(error);
        res.status(500).json({
            message: 'Something Went Wrong',
        })
    }
}

const employeeAttendanceStatus = async (req, res) => {
    try {
        const employeeId = req?.user?.id;
        if (!employeeId){
            return res.status(401).json({
                message: 'Unauthorized',
            })
        }
        const employee = await Employees.findByPk(employeeId, {
            include: [
                {
                    model: Attendances,
                    where: {
                        checked_out: false
                    },
                    required: false,
                    include: [
                        {
                            model: Attendance_Events
                        }
                    ]
                },
                {
                    model: Shifts,
                    required: true
                }
            ],
            order: [
                [Attendances, Attendance_Events, 'createdAt', 'ASC']
            ]
        });

        // console.log(employee)

        if (!employee?.id){
            return res.status(200).json({
                success: true,
                message: 'No Shift Allocated',
            })
        }

        const attendances = employee?.Attendances;

        

        const Shift = employee?.Shift;

        const shiftStart = Shift?.start;
        const shiftEnd = Shift?.end;
        const currentISTTime = getCurrentISTTime();

        const isShiftStarted = isWithinTimeRange(currentISTTime, shiftStart, shiftEnd);

        if (!attendances?.length){
            return res.status(200).json({
                success: true,
                data: {
                    checked_in: false,
                    in_break: false,
                    checked_out: false,
                    check_in_time: null,
                    remaining_personal_break_time: null,
                    remaining_official_break_time: null,
                    alloted_work_time: null,
                    is_official_break_time: false,
                    is_shift_started: isShiftStarted
                }
            })
        }

        const attendance = attendances[0];
        const attendanceEvents = attendance?.Attendance_Events;        
        const breakEvents = attendanceEvents?.slice(1);

        const inBreak = attendance?.on_break;
        const checkedOut = attendance?.checked_out;
        const checkInTime = attendance?.createdAt;
        
        // Calculate used break times
        const usedPersonalBreakTime = sumBreakTime(breakEvents, "PERSONAL_BREAK");
        const usedOfficialBreakTime = sumBreakTime(breakEvents, "OFFICIAL_BREAK");

        const totalBreakTimeUsed = addTimes(usedPersonalBreakTime, usedOfficialBreakTime);
        
        // Get alloted break times
        const allotedPersonalBreakTime = attendance?.alloted_personal_break_time;
        const allotedOfficialBreakTime = attendance?.alloted_official_break_time;
        
        // Calculate remaining break times by subtracting used from alloted
        const remainingPersonalBreakTime = subtractTimes(allotedPersonalBreakTime, usedPersonalBreakTime);
        const remainingOfficialBreakTime = subtractTimes(allotedOfficialBreakTime, usedOfficialBreakTime);
        
        const allotedWorkTime = attendance?.alloted_work_time;
        const totalCheckedInTime = durationBetweenTimestamps(getCurrentUTCTimestamp(), checkInTime);
        const achievedWorkTime = subtractTimes(totalCheckedInTime, totalBreakTimeUsed);
        const hasCompletedWorkTime = isTime1GreaterThanTime2(achievedWorkTime, allotedWorkTime);

        let isOfficialBreakTime = false;

        for (const batchBreak of breakEvents) {
            const breakStart = batchBreak?.start;
            const breakEnd = batchBreak?.end;
            if (!isTimeValid(breakStart) || !isTimeValid(breakEnd) || !isTimeValid(currentISTTime)) {
                continue;
            }
            if (isWithinTimeRange(currentISTTime, breakStart, breakEnd)) {
                isOfficialBreakTime = true;
                break;
            }
        }

        const dataToReturn = {
            checked_in: true,
            in_break: inBreak,
            checked_out: checkedOut,
            check_in_time: checkInTime,
            remaining_personal_break_time: remainingPersonalBreakTime,
            used_personal_break_time: usedPersonalBreakTime,
            alloted_personal_break_time: allotedPersonalBreakTime,
            remaining_official_break_time: remainingOfficialBreakTime,
            used_official_break_time: usedOfficialBreakTime,
            alloted_official_break_time: allotedOfficialBreakTime,
            total_break_time_used: totalBreakTimeUsed,
            alloted_work_time: allotedWorkTime,
            achieved_work_time: achievedWorkTime,
            is_official_break_time: isOfficialBreakTime,
            is_shift_started: isShiftStarted,
            has_completed_work_time: hasCompletedWorkTime,
        }


        res.status(200).json({
            message: 'Attendance status retrieved successfully',
            data: dataToReturn,
            success: true
        })
        
    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: 'Something Went Wrong',
        })
    }
}

module.exports = {
    checkIn,
    startPersonalBreak,
    endPersonalBreak,
    getAllAttendanceRecords,
    checkOut,
    employeeAttendanceStatus,
    startOfficialBreak,
    endOfficialBreak,
    getEmployeeAttendanceRecords
}
