const checkType = require('../helpers/checkType');
const {
    Leave_Policies, 
    Leave_Balances, 
    Leave_Applications, 
    Leave_History, 
    Employees,
    sequelize
} = require('../models');

const { Op, where } = require('sequelize');
const hasDuplicates = require('../utils/hasDuplicates');
const totalJoinedDays = require('../helpers/totalJoinedDays');
const isValidDate = require('../helpers/isValidDate');
const calculateLeaveDays = require('../helpers/calculateLeaveDays');
const getCurrentISTTimestamp = require('../helpers/getCurrentISTTimestamp');
const isNotPastDate = require('../helpers/isNotPastDate');

const createLeavePolicy = async (req, res) => {
    let transaction;
    try{
        const body = req?.body;
        if (!body){
            return res.status(400).json({message: "Invalid request body"});
        }

        const leaveName = body?.name;
        if (!(checkType(leaveName, "string") && leaveName?.trim())){
            return res.status(400).json({message: "Invalid leave name"});
        }
        const trimmedLeaveName = leaveName?.trim();

        const applicableTimeFromOnboard = parseInt(body?.applicable_time_from_onboard);
        if (!(checkType(applicableTimeFromOnboard, "number") && applicableTimeFromOnboard >= 0)){
            return res.status(400).json({message: "Invalid applicable time from onboard"});
        }

        const paidLeaveGrantedPerMonth = parseInt(body?.paid_leave_granted_per_month);
        if (!(checkType(paidLeaveGrantedPerMonth, "number") && paidLeaveGrantedPerMonth >= 0)){
            return res.status(400).json({message: "Invalid paid leave granted per month"});
        }

        const isSpecialLeave = body?.is_special_leave;
        if (!checkType(isSpecialLeave, "boolean")){
            return res.status(400).json({message: "Invalid 'is special leave'"});
        }

        const isOndemandLeave = body?.is_ondemand_leave;
        if (!checkType(isOndemandLeave, "boolean")){
            return res.status(400).json({message: "Invalid 'is ondemand leave'"})
        }

        const isPaidLeave = body?.is_paid_leave;
        if (!checkType(isPaidLeave, "boolean")){
            return res.status(400).json({message: "Invalid 'is paid leave'"})
        }

        const existingLeavePolicies = await Leave_Policies.findAll({
            attributes: ['name']
        })

        const existingLeavePolicyNames = existingLeavePolicies?.map((policy) => policy.name);

        existingLeavePolicyNames.push(trimmedLeaveName);

        if (hasDuplicates(existingLeavePolicyNames)){
            return res.status(400).json({message: "Leave policy name already exists"});
        }

        transaction = await sequelize.transaction();

        const leavePolicy = await Leave_Policies.create({
            name: trimmedLeaveName,
            applicable_time_from_onboard: applicableTimeFromOnboard,
            paid_leave_granted_per_month: paidLeaveGrantedPerMonth,
            is_special_leave: isSpecialLeave,
            is_ondemand_leave: isOndemandLeave,
            is_paid_leave: isPaidLeave
        }, { transaction });

        const leavePolicyId = leavePolicy.id;

        const employees = await Employees.findAll({
            attributes: ['id'],
        })

        const bulkPolicyCreate = employees?.map((employee) => ({
            employee_id: employee.id,
            leave_policy_id: leavePolicyId
        }));

        await Leave_Balances.bulkCreate(bulkPolicyCreate, {
            transaction
        });

        try{
            await transaction.commit();
        } catch (error){
            throw new Error("Failed to save leave policy");
        }

        const dataToReturn = {
            leavePolicy: leavePolicy
        }

        return res.status(200).json({
            data: dataToReturn,
            success: true,
            message: "Leave policy created successfully"
        })

    } catch(error){
        if (transaction){
            await transaction.rollback();
        }
        console.log(error);
        return res.status(500).json({message: "Internal Server Error"});
    }
}

const updateLeavePolicy = async (req, res) => {
    let transaction;
    try{
        const leavePolicyId = req?.params?.leave_policy_id;
        if (!leavePolicyId) {
            return res.status(400).json({message: "Leave policy id is required"});
        }
        const body = req?.body;
        if (!body) {
            return res.status(400).json({message: "Body is required"});
        }
        const leaveName = body?.name;
        if (!(checkType(leaveName,"string") && leaveName?.trim())){
            return res.status(400).json({message: "Invalid leave name"});
        }
        const trimmedLeaveName = leaveName.trim();
        const applicableTimeFromOnboard = parseInt(body?.applicable_time_from_onboard);
        if (!(checkType(applicableTimeFromOnboard,"number") && applicableTimeFromOnboard >= 0)){
            return res.status(400).json({message: "Invalid applicable time from onboard"});
        }
        const paidLeaveGrantedPerMonth = parseInt(body?.paid_leave_granted_per_month);
        if (!(checkType(paidLeaveGrantedPerMonth,"number") && paidLeaveGrantedPerMonth >= 0)){
            return res.status(400).json({message: "Invalid paid leave granted per month"});
        }
        const isSpecialLeave = body?.is_special_leave;
        if (!(checkType(isSpecialLeave,"boolean"))){
            return res.status(400).json({message: "Invalid is special leave"});
        }
        const isOndemandLeave = body?.is_ondemand_leave;
        if (!(checkType(isOndemandLeave,"boolean"))){
            return res.status(400).json({message: "Invalid is ondemand leave"});
        }
        const isPaidLeave = body?.is_paid_leave;
        if (!(checkType(isPaidLeave,"boolean"))){
            return res.status(400).json({message: "Invalid is paid leave"});
        }

        const isLeavePolicyExist = await Leave_Policies.findByPk(leavePolicyId);

        if (!isLeavePolicyExist) {
            return res.status(404).json({message: "Leave policy not found"});
        }
        
        const existingName = await Leave_Policies.findOne({
            where: {
                name: trimmedLeaveName,
                id: { [Op.ne]: leavePolicyId }
            }
        })

        console.log(existingName)

        if (existingName){
            return res.status(400).json({message: "Leave policy with this name already exists"})
        }

        transaction = await sequelize.transaction();

        try{
            const [updatedCount] = await Leave_Policies.update({
                name: trimmedLeaveName,
                applicable_time_from_onboard: applicableTimeFromOnboard,
                paid_leave_granted_per_month: paidLeaveGrantedPerMonth,
                is_special_leave: isSpecialLeave,
                is_ondemand_leave: isOndemandLeave,
                is_paid_leave: isPaidLeave
            },{
                where: {
                    id: leavePolicyId
                },
                transaction: transaction
            })

            if (updatedCount === 0){
                throw new Error("Leave policy not found");
            }

            await transaction.commit();

        } catch (error) {
            throw new Error("Failed to save leave policy");
        }

        return res.status(200).json({
            message: "Leave policy updated successfully",
            success: true
        })

    } catch (err){
        if (transaction){
            await transaction.rollback();
        }
        console.log(err);
        return res.status(500).json({message: "Internal Server Error"});s
    }
}

const disableLeavePolicy = async (req, res) => {
    let transaction;
    try{
        const leavePolicyId = req?.params?.leave_policy_id;
        if (!leavePolicyId){
            return res.status(400).json({message: "Leave policy id is required"})
        }
        const existingLeavePolicy = await Leave_Policies.findByPk(leavePolicyId);
        if (!existingLeavePolicy){
            return res.status(404).json({message: "Leave policy not found"})
        }
        if (!existingLeavePolicy?.is_active){
            return res.status(400).json({message: "Leave policy is already disabled"})
        }
        transaction = await sequelize.transaction();
        try {
            const [updatedCount] = await Leave_Policies.update({is_active: false},{
                where: {
                    id: leavePolicyId
                },
                transaction: transaction
            })
            if (updatedCount === 0){
                throw new Error("Leave policy not found");
            }
            await transaction.commit();
        } catch (error){
            throw new Error("Failed to disable leave policy")
        }

        return res.status(200).json({
            message: "Leave policy disabled successfully",
            success: true
        })
    } catch (error){
        if (transaction){
            await transaction.rollback();
        }
        console.log(error);
        return res.status(500).json({message: "Internal Server Error"});
    }
}

const enableLeavePolicy = async (req, res) => {
    let transaction;
    try{
        const leavePolicyId = req?.params?.leave_policy_id;
        if (!leavePolicyId){
            return res.status(400).json({message: "Leave policy id is required"})
        }
        const existingLeavePolicy = await Leave_Policies.findByPk(leavePolicyId);
        if (!existingLeavePolicy){
            return res.status(404).json({message: "Leave policy not found"})
        }
        if (existingLeavePolicy?.is_active){
            return res.status(400).json({message: "Leave policy is already enabled"})
        }
        transaction = await sequelize.transaction();
        try {
            const [updatedCount] = await Leave_Policies.update({is_active: true},{
                where: {
                    id: leavePolicyId
                },
                transaction: transaction
            })
            if (updatedCount === 0){
                throw new Error("Leave policy not found");
            }
            await transaction.commit();
        } catch (error){
            throw new Error("Failed to enable leave policy")
        }

        return res.status(200).json({
            message: "Leave policy enabled successfully",
            success: true
        })
    } catch (error){
        if (transaction){
            await transaction.rollback();
        }
        console.log(error);
        return res.status(500).json({message: "Internal Server Error"});
    }
}

const getLeavePolicies = async (req, res) => {
    try{
        const leavePolicies = await Leave_Policies.findAll();
        return res.status(200).json({
            data: leavePolicies,
            success: true,
            message: "Leave policies retrieved successfully"
        });
    } catch(err){
        console.log(err);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getLeavePolicy = async (req, res) => {
    try{
        const leavePolicyId = req?.params?.leave_policy_id;
        if (!leavePolicyId){
            return res.status(400).json({
                message: "Leave policy id is required",
            })
        }
        const leavePolicy = await Leave_Policies.findByPk(leavePolicyId);
        if (!leavePolicy){
            return res.status(404).json({
                message: "Leave policy not found",
            })
        }
        return res.status(200).json({
            data: leavePolicy,
            success: true,
            message: "Leave policies retrieved successfully"
        });
    } catch(err){
        console.log(err);
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getActiveNonSpecialLeaves = async (req, res) => {
    try{
        const employeeId = req?.user?.id;
        const activeNonSpecialLeaves = await Leave_Balances.findAll({
            where: {
                employee_id: employeeId,
            },
            include: [
                {
                    model: Leave_Policies,
                    where: {
                        is_active: true,
                        is_special_leave: false
                    },
                    required: true
                },
                {
                    model: Employees,
                    attributes: ["date_of_joining"],
                }
            ]
        });

        const dateOfJoining = activeNonSpecialLeaves?.[0]?.Employee.date_of_joining;
        const workingDays = totalJoinedDays(dateOfJoining);

        const formattedLeaves = activeNonSpecialLeaves.map(leave => ({
            id: leave?.Leave_Policy?.id,
            name: leave?.Leave_Policy?.name,
            available_leave: leave?.available_leave,
            leaves_in_process: leave?.leaves_in_process,
            applicable_time_from_onboard: leave?.Leave_Policy?.applicable_time_from_onboard,
            paid_leave_granted_per_month: leave?.Leave_Policy?.paid_leave_granted_per_month,
            is_ondemand_leave: leave?.Leave_Policy?.is_ondemand_leave,
            can_apply: ((leave?.Leave_Policy?.applicable_time_from_onboard <= workingDays) && (leave?.Leave_Policy?.is_ondemand_leave || leave?.available_leave)),
            is_paid_leave: leave?.Leave_Policy?.is_paid_leave,
            leaves_in_process: leave?.leaves_in_process
        }))

        return res.status(200).json({
            data: formattedLeaves,
            success: true,
            message: "Active non special leaves retrieved successfully"
        })
    } catch (err) {
        console.log(err)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const applyLeaveApplication = async (req, res) => {
    let transaction;
    try {
        const employeeId = req?.user?.id;
        const leavePolicyId = req?.params?.leave_policy_id;
        if (!leavePolicyId){
            return res.status(400).json({
                message: "Leave policy id is required"
            })
        }
        const body = req?.body;
        if (!body){
            return res.status(400).json({
                message: "Invalid request body",
            })
        }
        let leaveStartDate = body?.start;
        if (!(checkType(leaveStartDate, "string") && isValidDate(leaveStartDate.trim()))){
            return res.status(400).json({
                message: "Invalid leave start date"
            })
        }
        leaveStartDate = leaveStartDate.trim();

        if (!isNotPastDate(leaveStartDate)){
            return res.status(400).json({
                message: "Leave start date cannot be in the past"
            })
        }

        let leaveEndDate = body?.end;
        if (!(checkType(leaveEndDate, "string") && isValidDate(leaveEndDate.trim()))){
            return res.status(400).json({
                message: "Invalid leave end date"
            })
        }
        leaveEndDate = leaveEndDate.trim();

        let leaveReason = body?.reason;
        if (!(checkType(leaveReason, "string") && leaveReason.trim() && leaveReason.trim().length <= 100)){
            return res.status(400).json({
                message: "Leave reason is required and must not be more than 100 characters"
            })
        }
        leaveReason = leaveReason.trim();

        const leaveDays = calculateLeaveDays(leaveStartDate, leaveEndDate);
        if (!(leaveDays > 0)){
            return res.status(400).json({
                message: "Leave duration must be atleast 1 day"
            })
        }



        let supportingDocument = body?.supporting_document;
        if (!(checkType(supportingDocument, "string"))){
            return res.status(400).json({
                message: "Invalid supporting document"
            })
        }

        const leavePolicy = await Leave_Policies.findByPk(leavePolicyId,{
            where: {
                is_active: true,
                is_special_leave: false
            }
        });
        if (!leavePolicy){
            return res.status(404).json({
                message: "Leave type not found"
            })
        }

        const isPaidLeave = leavePolicy.is_paid_leave;

        transaction = await sequelize.transaction();
        const leaveApplication = await Leave_Applications.create({
            leave_policy_id: leavePolicyId,
            leave_days: leaveDays,
            is_paid_leave: isPaidLeave,
            start: leaveStartDate,
            end: leaveEndDate,
            reason: leaveReason,
            supporting_document: supportingDocument,
            employee_id: employeeId,
        }, {transaction});

        const leaveBalance = await Leave_Balances.findOne({
          where: {
            employee_id: employeeId,
            leave_policy_id: leavePolicyId
          },
          include: [{
            model: Leave_Policies,
            where: { is_ondemand_leave: false },
          }],
          transaction
        });

        if (leaveBalance) {
          await Leave_Balances.update({
            available_leave: leaveBalance.available_leave - leaveDays,
            leaves_in_process: leaveBalance.leaves_in_process + leaveDays
          }, {
            where: {
              employee_id: employeeId,
              leave_policy_id: leavePolicyId
            },
            transaction
          });
        }
    
        await transaction.commit();

        const dateToReturn = {
            leaveApplication: leaveApplication
        }

        return res.status(200).json({
            message: "Leave application submitted successfully",
            data: dateToReturn,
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

const getAllLeaveApplications = async (req, res) => {
    try {
        const leaveApplications = await Leave_Applications.findAll({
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
                },
                {
                    model: Leave_Policies,
                    attributes: ["name"],
                }
            ]
        });

        const formattedLeaveApplication = leaveApplications.map((application)=>({
            id: application?.id,
            employee_id: application?.employee_id,
            employee_first_name: application?.Applicant?.first_name,
            employee_last_name: application?.Applicant?.last_name,
            employee_email: application?.Applicant?.email,
            leave_policy_name: application?.Leave_Policy?.name,
            leave_days: application?.leave_days,
            status: application?.status,
            approver_id: application?.Approver?.id || "NULL",
            approver_first_name: application?.Approver?.first_name || "NULL",
            approver_last_name: application?.Approver?.last_name || "NULL",
            action_at: application?.action_at || "NULL",
            created_at: application?.createdAt || "NULL"
        }))

        return res.status(200).json({
            message: "Leave applications retrieved successfully",
            data: formattedLeaveApplication,
            success: true
        })
    } catch (error){
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getReviewLeaveApplication = async (req, res) => {
    try {
        const leaveApplicationId = req?.params?.leave_application_id;
        if (!leaveApplicationId) {
            return res.status(400).json({
                message: "Leave application id is required",
            })
        }
        const leaveApplication = await Leave_Applications.findByPk(leaveApplicationId,{
            include: [
                {
                    model: Employees,
                    as: "Applicant",
                    attributes: ["id", "first_name", "last_name", "email"],
                },
                {
                    model: Leave_Policies,
                    attributes: ["name"],
                }
            ]
        })
        if (!leaveApplication) {
            return res.status(404).json({
                message: "Leave application not found",
            })
        }
        const formattedLeaveApplication = {
            id: leaveApplication.id,
            employee_id: leaveApplication.employee_id,
            employee_first_name: leaveApplication.Applicant.first_name,
            employee_last_name: leaveApplication.Applicant.last_name,
            employee_email: leaveApplication.Applicant.email,
            leave_policy_name: leaveApplication.Leave_Policy.name,
            leave_days: leaveApplication.leave_days,
            leave_start_date: leaveApplication.start,
            leave_end_date: leaveApplication.end,
            leave_reason: leaveApplication?.reason,
            supporting_document: leaveApplication?.supporting_document
        }

        return res.status(200).json({
            message: "Leave application found",
            data: formattedLeaveApplication,
            success: true
        })
    } catch (error){
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getMyLeaveApplications = async (req, res) => {
    try {
        const employeeId = req.user.id;
        const leaveApplications = await Leave_Applications.findAll({
            where: {
                employee_id: employeeId
            },
            include: [
                {
                    model: Leave_Policies,
                    attributes: ["name"]
                },
                {
                    model: Employees,
                    as: "Approver",
                    attributes: ["id","first_name", "last_name", "email"]
                }
            ]
        })

        const formattedLeaveApplications = leaveApplications.map((leaveApplication) => ({
            id: leaveApplication.id,
            employee_id: leaveApplication.employee_id,
            leave_policy_name: leaveApplication.Leave_Policy.name,
            leave_days: leaveApplication.leave_days,
            status: leaveApplication.status,
            approver_id: leaveApplication?.Approver?.id,
            approver_first_name: leaveApplication?.Approver?.first_name,
            approver_last_name: leaveApplication?.Approver?.last_name,
            action_at: leaveApplication?.action_at,
            created_at: leaveApplication?.createdAt
        }))

        return res.status(200).json({
            message: "Fetched Leave applications",
            data: formattedLeaveApplications,
            success: true
        })
        
    } catch (error){
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const getMyLeaveApplication = async (req, res) => {
    try {
        const employeeId = req.user.id;
        const leaveApplicationId = req?.params?.leave_application_id;
        if (!leaveApplicationId) {
            return res.status(400).json({
                message: "Leave application id is required",
            })
        }
        const leaveApplication = await Leave_Applications.findByPk(leaveApplicationId,{
            where:{
                employee_id: employeeId
            },
            include: [
                {
                    model: Employees,
                    as: "Applicant",
                    attributes: ["id", "first_name", "last_name", "email"],
                },
                {
                    model: Leave_Policies,
                    attributes: ["name"],
                }
            ]
        })
        if (!leaveApplication) {
            return res.status(404).json({
                message: "Leave application not found",
            })
        }
        const formattedLeaveApplication = {
            id: leaveApplication.id,
            leave_name: leaveApplication.Leave_Policy.name,
            leave_days: leaveApplication.leave_days,
            start: leaveApplication.start,
            end: leaveApplication.end,
            reason: leaveApplication?.reason,
            supporting_document: leaveApplication?.supporting_document
        }

        return res.status(200).json({
            message: "Leave application found",
            data: formattedLeaveApplication,
            success: true
        })
    } catch (error){
        console.log(error)
        return res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

const cancelLeaveApplication = async (req, res) => {
    let transaction;
    try{
        const employeeId = req.user.id;
        const leaveApplicationId = req?.params?.leave_application_id;
        if (!leaveApplicationId) {
            return res.status(400).json({
                message: "Leave application id is required",
            })
        }
        transaction = await sequelize.transaction()
        const leaveApplication = await Leave_Applications.findByPk(leaveApplicationId,{
            where: {
                status: "PENDING",
                employee_id: employeeId
            },
            transaction
        })
        if (!leaveApplication) {
            return res.status(404).json({
                message: "Leave application not found",
            })
        }
        await leaveApplication.update({
            status: "CANCELLED"
        },{
            where: {
                id: leaveApplicationId,
                employee_id: employeeId,
                status: "PENDING"
            },
            transaction
        })
        await transaction.commit();
        return res.status(200).json({
            message: "Leave application cancelled successfully",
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

const rejectLeaveApplication = async (req, res) => {
    let transaction;
    try{
        const employeeId = req.user.id;
        const leaveApplicationId = req?.params?.leave_application_id;
        if (!leaveApplicationId) {
            return res.status(400).json({
                message: "Leave application id is required",
            })
        }
        transaction = await sequelize.transaction()
        const leaveApplication = await Leave_Applications.findByPk(leaveApplicationId, {
            where: {
                status: "PENDING"
            },
            transaction
        })
        if (!leaveApplication) {
            return res.status(404).json({
                message: "Leave application not found",
            })
        }
        await Leave_Applications.update({
            status: "REJECTED",
            action_by: employeeId,
            action_at: getCurrentISTTimestamp()
        }, {
            where: {
                id: leaveApplicationId
            }
        })

        return res.json({
            message: "Leave application rejected successfully",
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

const approveLeaveApplication = async (req, res) => {
    let transaction;
    try{
        const employeeId = req.user.id;
        const leaveApplicationId = req?.params?.leave_application_id;
        if (!leaveApplicationId) {
            return res.status(400).json({
                message: "Leave application id is required",
            })
        }
        transaction = await sequelize.transaction()
        const leaveApplication = await Leave_Applications.findByPk(leaveApplicationId, {
            where: {
                status: "PENDING"
            },
            transaction
        })
        if (!leaveApplication) {
            return res.status(404).json({
                message: "Leave application not found",
            })
        }
        const [applicationUpdateCount] = await Leave_Applications.update({
            status: "APPROVED",
            action_by: employeeId,
            action_at: getCurrentISTTimestamp()
        }, {
            where: {
                id: leaveApplicationId,
                status: "PENDING"
            }
        })

        if (applicationUpdateCount === 0) {
            return res.status(404).json({
                message: "Leave application is not in pending state",
            })
        }

        return res.json({
            message: "Leave application approved successfully",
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

const grantSpecialLeaveToEmployee = async (req, res) => {
    let transaction;
    try{
        const employeeId = req.params.employee_id;
        if (!employeeId) {
            return res.status(400).json({
                message: "Employee id is required",
            })
        }
        const body = req?.body;
        if (!body) {
            return res.status(400).json({
                message: "Invalid request body",
            })
        }
        const leaveReason = body.leave_reason;
        // if (!())
        
    } catch (error){
        
    }
}


module.exports = {
    createLeavePolicy,
    updateLeavePolicy,
    disableLeavePolicy,
    enableLeavePolicy,
    getLeavePolicies,
    getLeavePolicy,
    getActiveNonSpecialLeaves,
    applyLeaveApplication,
    getAllLeaveApplications,
    getReviewLeaveApplication,
    getMyLeaveApplications,
    getMyLeaveApplication,
    cancelLeaveApplication,
    rejectLeaveApplication,
    approveLeaveApplication
}