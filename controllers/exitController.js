const checkType = require('../helpers/checkType');
const {
    Employees,
    Resignation_Applications,
    Terminate_Employees,
    Employee_Events,
    Attendances,
    Attendance_Events,
    sequelize
} = require('../models');

const getCurrentISTTimestamp = require('../helpers/getCurrentISTTimestamp');
const { Op } = require('sequelize');
const isValidDate = require('@/helpers/isValidDate');
const { ATTENDANCE_EVENTS } = require('@/constants');
const sumBreakTime = require('@/helpers/sumBreakTime');
const addTimes = require('@/helpers/addTimes');
const getCurrentUTCTime = require('@/helpers/getCurrentUTCTime');

const applyResignationApplication = async (req, res) => {
    let transaction;
    try {
        const employeeId = req?.user?.id;
        const body = req?.body;
        if (!body){
            return res.status(400).json({
                message: "Invalid request body",
            })
        }
        let content = body?.content;
        if (!(content && checkType(content, "string") && content.trim().length <= 2000)){
            return res.status(400).json({
                message: "Content is required and cannot be more than 2000 characters",
            })
        }
        content = content.trim();

        let supportingDocument = body?.supporting_document;
        if (!(checkType(supportingDocument, "string"))){
            return res.status(400).json({
                message: "Invalid supporting document"
            })
        }

        const employee = await Employees.findOne({
            where: {
                id: employeeId,
                is_active: true
            }
        })
        if (!employee){
            return res.status(404).json({
                message: "Employee not found"
            })
        }

        const existingResignation = await Resignation_Applications.findOne({
            where: {
                employee_id: employeeId,
                status: {[Op.in]: ["PENDING", "APPROVED"]},
                employee_left_at: null
            }
        })
        if (existingResignation){
            return res.status(400).json({
                message: "You have an existing resignation application that is still in process"
            })
        }

        transaction = await sequelize.transaction();
        const resignationApplication = await Resignation_Applications.create({
            content: content,
            supporting_document: supportingDocument,
            employee_id: employeeId,
        }, {transaction});
    
        await transaction.commit();

        return res.status(200).json({
            message: "Resignation application submitted successfully",
            success: true
        })
    } catch (error){
        if (transaction) {
            await transaction.rollback();
        }
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getAllResignationApplications = async (req, res) => {
    try {
        const resignationApplications = await Resignation_Applications.findAll({
            include: [
                 {
                    model: Employees,
                    as: 'Applicant',
                    attributes: ["id", "first_name", "last_name", "email"],
                },
                {
                    model: Employees,
                    as: 'Approver',
                    attributes: ["id", "first_name", "last_name"],
                }
            ]
        });

        const formattedResignationApplications = resignationApplications.map((application)=>({
            id: application?.id,
            employee_id: application?.employee_id,
            employee_first_name: application?.Applicant?.first_name,
            employee_last_name: application?.Applicant?.last_name,
            employee_email: application?.Applicant?.email,
            status: application?.status,
            notice_period_ends_at: application?.notice_period_ends_at || "NULL",
            employee_left_at: application?.employee_left_at || "NULL",
            approver_id: application?.Approver?.id || "NULL",
            approver_first_name: application?.Approver?.first_name || "NULL",
            approver_last_name: application?.Approver?.last_name || "NULL",
            action_at: application?.action_at || "NULL",
            created_at: application?.createdAt || "NULL"
        }))

        return res.status(200).json({
            message: "Resignation applications retrieved successfully",
            data: formattedResignationApplications,
            success: true
        })
    } catch (error){
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getReviewResignationApplication = async (req, res) => {
    try {
        const resignationApplicationId = req?.params?.resignation_application_id;
        if (!resignationApplicationId) {
            return res.status(400).json({
                message: "Resignation application id is required",
            })
        }
        const resignationApplication = await Resignation_Applications.findByPk(resignationApplicationId,{
            include: [
                {
                    model: Employees,
                    as: "Applicant",
                    attributes: ["id", "first_name", "last_name", "email"],
                }
            ]
        })
        if (!resignationApplication) {
            return res.status(404).json({
                message: "Leave application not found",
            })
        }
        const formattedResignationApplication = {
            id: resignationApplication.id,
            employee_id: resignationApplication.employee_id,
            employee_first_name: resignationApplication.Applicant.first_name,
            employee_last_name: resignationApplication.Applicant.last_name,
            employee_email: resignationApplication.Applicant.email,
            content: resignationApplication.content,
            supporting_document: resignationApplication?.supporting_document
        }

        return res.status(200).json({
            message: "Leave application found",
            data: formattedResignationApplication,
            success: true
        })
    } catch (error){
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getMyResignationApplications = async (req, res) => {
    try {
        const employeeId = req.user.id;
        const resignationApplications = await Resignation_Applications.findAll({
            where: {
                employee_id: employeeId
            },
            include: [
                {
                    model: Employees,
                    as: "Approver",
                    attributes: ["id","first_name", "last_name", "email"]
                }
            ]
        })

        const formattedResignationApplications = resignationApplications.map((resignationApplication) => ({
            id: resignationApplication?.id,
            employee_id: resignationApplication?.employee_id,
            status: resignationApplication?.status,
            notice_period_ends_at: resignationApplication?.notice_period_ends_at || "NULL",
            employee_left_at: resignationApplication?.employee_left_at || "NULL",
            approver_id: resignationApplication?.Approver?.id || "NULL",
            approver_first_name: resignationApplication?.Approver?.first_name || "NULL",
            approver_last_name: resignationApplication?.Approver?.last_name || "NULL",
            action_at: resignationApplication?.action_at || "NULL",
            created_at: resignationApplication?.createdAt
        }))

        return res.status(200).json({
            message: "Fetched Resignation applications",
            data: formattedResignationApplications,
            success: true
        })
        
    } catch (error){
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getMyResignationApplication = async (req, res) => {
    try {
        const employeeId = req.user.id;
        const resignationApplicationId = req?.params?.resignation_application_id;
        if (!resignationApplicationId) {
            return res.status(400).json({
                message: "Resignation application id is required",
            })
        }
        const resignationApplication = await Resignation_Applications.findByPk(resignationApplicationId,{
            where:{
                employee_id: employeeId
            },
            include: [
                {
                    model: Employees,
                    as: "Applicant",
                    attributes: ["id", "first_name", "last_name", "email"],
                }
            ]
        })
        if (!resignationApplication) {
            return res.status(404).json({
                message: "Resignation application not found",
            })
        }
        const formattedResignationApplication = {
            id: resignationApplication.id,
            content: resignationApplication?.content,
            supporting_document: resignationApplication?.supporting_document
        }

        return res.status(200).json({
            message: "Leave application found",
            data: formattedResignationApplication,
            success: true
        })
    } catch (error){
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const cancelResignationApplication = async (req, res) => {
    let transaction;
    try{
        const employeeId = req.user.id;
        const resignationApplicationId = req?.params?.resignation_application_id;
        if (!resignationApplicationId) {
            return res.status(400).json({
                message: "Resignation application id is required",
            })
        }
        transaction = await sequelize.transaction()
        const resignationApplication = await Resignation_Applications.findOne({
            where: {
                id: resignationApplicationId,
                status: "PENDING",
                employee_id: employeeId
            },
            transaction
        })
        if (!resignationApplication) {
            return res.status(404).json({
                message: "Resignation application not found",
            })
        }
        await resignationApplication.update({
            status: "CANCELLED"
        },{
            where: {
                id: resignationApplication,
                employee_id: employeeId,
                status: "PENDING"
            },
            transaction
        })
        await transaction.commit();
        return res.status(200).json({
            message: "Resignation application cancelled successfully",
            success: true
        })
    } catch(error){
        if (transaction) {
            await transaction.rollback()
        }
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const rejectResignationApplication = async (req, res) => {
    let transaction;
    try{
        const employeeId = req.user.id;
        const resignationApplicationId = req?.params?.resignation_application_id;
        if (!resignationApplicationId) {
            return res.status(400).json({
                message: "Resignation application id is required",
            })
        }
        transaction = await sequelize.transaction()
        const resignationApplication = await Resignation_Applications.findOne({
            where: {
                id: resignationApplicationId,
                status: "PENDING"
            },
            transaction
        })
        if (!resignationApplication) {
            return res.status(404).json({
                message: "Resignation application not found",
            })
        }
        await Resignation_Applications.update({
            status: "REJECTED",
            action_by: employeeId,
            action_at: getCurrentISTTimestamp()
        }, {
            where: {
                id: resignationApplicationId,
                status: "PENDING"
            },
            transaction
        })
        await transaction.commit();

        return res.json({
            message: "Resignation application rejected successfully",
            success: true
        })
    } catch (error){
        if (transaction) {
            await transaction.rollback()
        }
        console.error(error);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const approveResignationApplication = async (req, res) => {
    let transaction;
    try{
        const employeeId = req.user.id;
        const resignationApplicationId = req?.params?.resignation_application_id;
        if (!resignationApplicationId) {
            return res.status(400).json({
                message: "Resignation application id is required",
            })
        }
        const body = req.body;
        if (!body) {
            return res.status(400).json({
                message: "Invalid request body",
            })
        }
        let notice_period_ends_at = body.notice_period_ends_at;
        if (!(notice_period_ends_at && checkType(notice_period_ends_at, "string") && isValidDate(notice_period_ends_at.trim()))) {
            return res.status(400).json({
                message: "Invalid notice period ends at date",
            })
        }
        notice_period_ends_at = notice_period_ends_at.trim()

        transaction = await sequelize.transaction()
        const resignationApplication = await Resignation_Applications.findOne({
            where: {
                id: resignationApplicationId,
                status: "PENDING"
            },
            transaction
        })
        if (!resignationApplication) {
            return res.status(404).json({
                message: "Leave application not found",
            })
        }

        const resignationEmployeeId = resignationApplication.employee_id;

        await Employee_Events.create({
            employee_id: resignationEmployeeId,
            name: "RESIGNED",
            action_by: employeeId
        }, { transaction });

        await Resignation_Applications.update({
            status: "APPROVED",
            action_by: employeeId,
            notice_period_ends_at: notice_period_ends_at,
            action_at: getCurrentISTTimestamp()
        }, {
            where: {
                id: leaveApplicationId,
                status: "PENDING"
            },
            transaction
        })

        await transaction.commit()

        return res.status(200).json({
            message: "Resignation application approved successfully",
            success: true
        })
    } catch (error){
        console.error(error);
        if (transaction) {
            await transaction.rollback()
        }
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const resignedEmployeeLeftCompany = async (req, res) => {
    let transaction;
    try{
        const actionTakerId = req.user.id;
        const resignationApplicationId = req.params.resignation_application_id;
        if (!resignationApplicationId) {
            return res.status(400).json({
                message: "Resignation application id is required",
            })
        }
        const resignationApplication = await Resignation_Applications.findOne({
            where: {
                id: resignationApplicationId,
                status: "APPROVED",
                employee_left_at: null
            }
        })

        if (!resignationApplication) {
            return res.status(404).json({
                message: "Resignation application not found",
            })
        }

        transaction = await sequelize.transaction();

        await resignationApplication.update({
            employee_left_at: new Date(),
            action_by: actionTakerId,
            action_at: getCurrentISTTimestamp()
        }, { transaction: transaction});

        const resignationEmployeeId = resignationApplication.employee_id;

        await Employee_Events.create({
            employee_id: resignationEmployeeId,
            name: "LEFT COMPANY",
            action_by: actionTakerId
        }, { transaction });

        const resignationEmployee = await Employees.findOne({
            where: {
                id: resignationEmployeeId
            }, 
            transaction: transaction 
        });

        const attendance = await Attendances.findOne({
            where: {
                employee_id: resignationEmployeeId,
                checked_out: false
            },
            transaction: transaction,
            include: [
                {
                    model: Attendance_Events
                }
            ]
        })

        if (attendance && resignationEmployee.in_break) {
            const attendanceEvents = attendance.Attendance_Events || [];
            const lastEvent = attendanceEvents[attendanceEvents.length - 1];
            const lastEventType = lastEvent.event_type;
            if (lastEventType === ATTENDANCE_EVENTS.PERSONAL_BREAK_START) {
                await Attendance_Events.create({
                    attendance_id: attendance.id,
                    event_name: 'PERSONAL BREAK END',
                    event_type: ATTENDANCE_EVENTS.PERSONAL_BREAK_END,
                }, { transaction });
            } else if (lastEventType === ATTENDANCE_EVENTS.OFFICIAL_BREAK_START) {
                await Attendance_Events.create({
                    attendance_id: attendance.id,
                    event_name: 'OFFICIAL BREAK END',
                    event_type: ATTENDANCE_EVENTS.OFFICIAL_BREAK_END,
                }, { transaction });
            }
            await attendance.update({
                on_break:false,
                is_working: true
            }, { transaction });

            await resignationEmployee.update({ in_break: false }, {
                transaction
            })
        } else if (attendance) {
            const attendanceEvents = attendance?.Attendance_Events;
            const breakEvents = attendanceEvents?.slice(1);

            const personalBreakTime = sumBreakTime(breakEvents, "PERSONAL_BREAK");
            const officialBreakTime = sumBreakTime(breakEvents, "OFFICIAL_BREAK");
            const totalBreakTime = addTimes(personalBreakTime, officialBreakTime);

            const checkInTime = attendance?.createdAt;
            const checkedInTime = durationBetweenTimestamps(getCurrentUTCTimestamp(), checkInTime);
            const workTime = subtractTimes(checkedInTime, totalBreakTime);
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

            await resignationEmployee.update({
                checked_in: false
            }, { transaction })
        }

        await resignationEmployee.update({
            is_active: false,
            on_leave: false,
            checked_in: false,
            in_break: false,
        }, { transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: "Employee left the company successfully",
        })

    } catch (error){
        if (transaction) {
            await transaction.rollback()
        }
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const terminateEmployee = async (req, res) => {
    let transaction;
    try {
        const actionTakerId = req.user.id;
        const employeeId = req.params.employee_id;
        if (!employeeId) {
            return res.status(400).json({
                message: "Employee ID is required"
            })
        }
        const body = req.body;
        if (!body) {
            return res.status(400).json({
                message: "Request body is required"
            })
        }
        let content = body.content;
        if (!(content && checkType(content, "string") && content.trim().length <= 2000)) {
            return res.status(400).json({
                message: "Reason must be a string with a maximum length of 2000 characters"
            })
        }
        let notice_period_ends_at = body.notice_period_ends_at;
        if (!(notice_period_ends_at && checkType(notice_period_ends_at, "string") && isValidDate(notice_period_ends_at))) {
            return res.status(400).json({
                message: "Notice period ends at is required"
            })
        }
        const employee = await Employees.findOne({
            where: {
                id: employeeId,
                is_active: true
            }
        })
        if (!employee) {
            return res.status(404).json({
                message: "Employee is not active"
            })
        }
        transaction = await sequelize.transaction();
        
        await Terminate_Employees.create({
            employee_id: employeeId,
            action_by: actionTakerId,
            content: content,
            notice_period_ends_at: notice_period_ends_at
        }, { transaction });

        await Employee_Events.create({
            employee_id: employeeId,
            name: "TERMINATED",
            action_by: actionTakerId
        }, { transaction: transaction })

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: "Employee terminated successfully"
        })

    } catch (error){
        if (transaction){
            await transaction.rollback()
        }
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const terminatedEmployeeLeftCompany = async (req, res) => {
    let transaction;
    try{
        const actionTakerId = req.user.id;
        const terminationId = req.params.termination_id;
        if (!terminationId) {
            return res.status(400).json({
                message: "Termination id is required",
            })
        }
        const termination = await Terminate_Employees.findOne({
            where: {
                id: terminationId,
                employee_left_at: null
            }
        })

        if (!termination) {
            return res.status(404).json({
                message: "Termination not found",
            })
        }

        transaction = await sequelize.transaction();

        await termination.update({
            employee_left_at: getCurrentISTTimestamp(),
            action_by: actionTakerId
        }, { transaction: transaction});

        const terminatedEmployeeId = termination.employee_id;

        await Employee_Events.create({
            employee_id: terminatedEmployeeId,
            name: "LEFT COMPANY",
            action_by: actionTakerId
        }, { transaction });

        const terminatedEmployee = await Employees.findOne({
            where: {
                id: terminatedEmployeeId
            }, 
            transaction: transaction 
        });

        const attendance = await Attendances.findOne({
            where: {
                employee_id: resignationEmployeeId,
                checked_out: false
            },
            transaction: transaction,
            include: [
                {
                    model: Attendance_Events
                }
            ]
        })

        if (attendance && terminatedEmployee.in_break) {
            const attendanceEvents = attendance.Attendance_Events || [];
            const lastEvent = attendanceEvents[attendanceEvents.length - 1];
            const lastEventType = lastEvent.event_type;
            if (lastEventType === ATTENDANCE_EVENTS.PERSONAL_BREAK_START) {
                await Attendance_Events.create({
                    attendance_id: attendance.id,
                    event_name: 'PERSONAL BREAK END',
                    event_type: ATTENDANCE_EVENTS.PERSONAL_BREAK_END,
                }, { transaction });
            } else if (lastEventType === ATTENDANCE_EVENTS.OFFICIAL_BREAK_START) {
                await Attendance_Events.create({
                    attendance_id: attendance.id,
                    event_name: 'OFFICIAL BREAK END',
                    event_type: ATTENDANCE_EVENTS.OFFICIAL_BREAK_END,
                }, { transaction });
            }
            await attendance.update({
                on_break:false,
                is_working: true
            }, { transaction });

            await terminatedEmployee.update({ in_break: false }, {
                transaction
            })
        } else if (attendance) {
            const attendanceEvents = attendance?.Attendance_Events;
            const breakEvents = attendanceEvents?.slice(1);

            const personalBreakTime = sumBreakTime(breakEvents, "PERSONAL_BREAK");
            const officialBreakTime = sumBreakTime(breakEvents, "OFFICIAL_BREAK");
            const totalBreakTime = addTimes(personalBreakTime, officialBreakTime);

            const checkInTime = attendance?.createdAt;
            const checkedInTime = durationBetweenTimestamps(getCurrentUTCTimestamp(), checkInTime);
            const workTime = subtractTimes(checkedInTime, totalBreakTime);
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

            await terminatedEmployee.update({
                checked_in: false
            }, { transaction })
        }

        await terminatedEmployee.update({
            is_active: false,
            on_leave: false,
            checked_in: false,
            in_break: false,
        }, { transaction });

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: "Employee left the company successfully",
        })

    } catch (error){
        if (transaction) {
            await transaction.rollback()
        }
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getTerminations = async (req, res) => {
    try{
        const terminations = await Terminate_Employees.findAll({
            include: [
                {
                    model: Employees,
                    as: 'TerminatedEmployee',
                    attributes: ['id', 'first_name', 'last_name', 'email'],
                    required: true
                }
            ]
        });
        const formattedTerminations = terminations.map((termination) => ({
            id: termination.id,
            employee_id: termination.employee_id,
            employee_first_name: termination.TerminatedEmployee.first_name,
            employee_last_name: termination.TerminatedEmployee.last_name,
            employee_email: termination.TerminatedEmployee.email,
            createdAt: termination.createdAt,
            notice_period_ends_at: termination.notice_period_ends_at,
            employee_left_at: termination.employee_left_at
        }));

        return res.status(200).json({
            success: true,
            message: "Terminations retrieved successfully",
            data: formattedTerminations
        })

    } catch (error){
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getTermination = async (req, res) => {
    try{
        const terminationId = req.params.termination_id;
        if (!terminationId) {
            return res.status(400).json({
                message: "Termination ID is required"
            })
        }
        const termination = await Terminate_Employees.findOne({
            where: {
                id: terminationId
            }
        });
        const formattedTerminations = {
            id: termination.id,
            content: termination.content,
            notice_period_ends_at: termination.notice_period_ends_at,
        };

        return res.status(200).json({
            success: true,
            message: "Terminations retrieved successfully",
            data: formattedTerminations
        })

    } catch (error){
        console.error(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}


module.exports = {
    applyResignationApplication,
    getAllResignationApplications,
    getReviewResignationApplication,
    getMyResignationApplications,
    getMyResignationApplication,
    cancelResignationApplication,
    rejectResignationApplication,
    approveResignationApplication,
    resignedEmployeeLeftCompany,
    terminatedEmployeeLeftCompany,
    terminateEmployee,
    getTerminations,
    getTermination
}