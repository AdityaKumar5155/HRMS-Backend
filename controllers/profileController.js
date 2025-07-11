const updateEmployeeProfileByHRSchema = require("../schemas/profileUpdateSchemas/updateEmployeeProfileByHRSchema");
const { Employees, Profile_Update_History, Profile_Update_Components, sequelize } = require("../models");
const compareObjectUpdate = require("../helpers/compareObjectUpdate");

const updateEmployeeProfileByHR = async (req, res) => {
    let transaction;
    try{
        const updatedBy = req.user.id;
        const employeeId = req.params.employee_id;
        if (employeeId){
            return res.status(400).json({
                message: "Employee Id is required"
            })
        }
        const body = req.body;
        if (body){
            return res.status(400).json({
                message: "Invalid request body"
            })
        }
        const result = updateEmployeeProfileByHRSchema.safeParse(body);
        if (!result.success){
            const formattedErrors = result.error.format();
            const firstMessage = result.error.issues[0]?.message || "Validation failed";
            return res.status(400).json({
              message: firstMessage,
              errors: formattedErrors
            });
        }

        const validatedProfile = result.data;


        
        const employee = await Employees.findOne({
            where: {
                id: employeeId
            }
        })
        if (!employee){
            return res.status(404).json({
                message: "Employee not found"
            })
        }

        const oldProfileValidation = updateEmployeeProfileByHRSchema.safeParse(employee);
        if (!oldProfileValidation.success){
            const formattedErrors = result.error.format();
            const firstMessage = result.error.issues[0]?.message || "Validation failed";
            return res.status(400).json({
              message: `Old profile : ${firstMessage}`,
              errors: formattedErrors
            });
        }
        const oldProfile = oldProfileValidation.data;

        const changedFields = compareObjectUpdate(oldProfile, validatedProfile);

        transaction = await sequelize.transaction();

        await employee.update(validatedProfile, {
            transaction: transaction
        })

        const profileUpdateHistory = await Profile_Update_History.create({
            updated_by: updatedBy
        })

        const profileUpdateHistoryId = profileUpdateHistory.id;

        const profileUpdateComponentsToInsert = Object.keys(changedFields).map((key) => ({
            history_id: profileUpdateHistoryId,
            name: key,
            old_value: changedFields[key].old,
            new_value: changedFields[key].new
        }))

        await Profile_Update_Components.bulkCreate(profileUpdateComponentsToInsert, {
            transaction: transaction
        })

        await transaction.commit();

        return res.status(200).json({
            success: true,
            message: "Employee Profile Updated Successfully"
        })        
    } catch(error){
        if (transaction){
            await transaction.commit();
        }
    }
}

module.exports = {
    updateEmployeeProfileByHR
}