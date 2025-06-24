const { Op } = require('sequelize');
const { Payrolls, sequelize, Payroll_Components, Payroll_Component_Policies, OrganizationPolicies } = require('../models');

const generatePayroll = async (req, res) => {
    try {
      const { email, payroll_data } = req.body;
      const transaction = await sequelize.transaction();
  
      try {
        // Validate payroll data against policies
        const policies = await Payroll_Component_Policies.findAll({
          transaction
        });

        // Check if all required components are present
        const missingComponents = policies
          .filter(policy => !payroll_data.hasOwnProperty(policy.name))
          .map(policy => policy.name);

        if (missingComponents.length > 0) {
          throw new Error(`Missing payroll components: ${missingComponents.join(", ")}`);
        }

        // Ensure basic salary component has a value
        const basicSalaryPolicy = policies.find(policy => policy.is_basic_salary);
        if (!basicSalaryPolicy || !payroll_data[basicSalaryPolicy.name] || payroll_data[basicSalaryPolicy.name] <= 0) {
          throw new Error("Basic salary component must have a value greater than 0");
        }

        const payroll = await Payrolls.create({
          email
        }, { transaction });
  
        const payrollComponents = Object.entries(payroll_data).map(([field, value]) => ({
          payroll_id: payroll.id,
          payroll_field: field,
          payroll_value: value
        }));
  
        await Payroll_Components.bulkCreate(payrollComponents, { transaction })
  
        await transaction.commit();
        
        return res.status(200).json({ 
          message: 'Payroll generated successfully', 
          data: payroll, 
          success: true 
        });
      } catch (err) {
        await transaction.rollback();
        console.error("Transaction failed:", err);
        throw err;
      }
    } catch (err) {
      res.status(500).json({ 
        message: err.message || 'Error generating payroll', 
        success: false 
      });
    }
  };

// const updatePayrollComponentPolicies = async (req, res) => {
//     const transaction = await sequelize.transaction();
//     try {
//         const { components } = req.body;
        
//         // Validate input
//         if (!Array.isArray(components)) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Invalid input format. Expected an array of components.'
//             });
//         }

//         // Ensure at least one component is marked as basic salary
//         const hasBasicSalary = components.some(comp => comp.is_basic_salary);
//         if (!hasBasicSalary) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'At least one component must be marked as basic salary.'
//             });
//         }

//         // Ensure basic salary component is of type 'Fixed'
//         const basicSalaryComponent = components.find(comp => comp.is_basic_salary);
//         if (basicSalaryComponent.type !== 'Fixed') {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Basic salary component must be of Fixed type.'
//             });
//         }

//         // Check for duplicate component names
//         const names = components.map(comp => comp.name.trim().toLowerCase());
//         const hasDuplicates = names.some((name, index) => names.indexOf(name) !== index);
//         if (hasDuplicates) {
//             return res.status(400).json({
//                 success: false,
//                 message: 'Duplicate component names are not allowed.'
//             });
//         }

//         // Delete existing policies
//         await Payroll_Component_Policies.destroy({
//             where: {},
//             transaction
//         });

//         // Create new policies
//         const policies = components.map(component => ({
//             name: component.name.trim(),
//             type: component.type,
//             is_basic_salary: component.is_basic_salary || false
//         }));

//         await Payroll_Component_Policies.bulkCreate(policies, {
//             transaction
//         });

//         await transaction.commit();

//         res.status(200).json({
//             success: true,
//             message: 'Payroll component policies updated successfully',
//             data: policies
//         });
//     } catch (error) {
//         await transaction.rollback();
//         console.error('Error updating payroll component policies:', error);
//         res.status(500).json({
//             success: false,
//             message: 'Failed to update payroll component policies'
//         });
//     }
// };

const updatePayrollComponentPolicies = async (req, res) => {
  const transaction = await sequelize.transaction();
  try {
    const { components } = req.body;

    if (!Array.isArray(components) || components.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Expected a non-empty array of components.',
      });
    }

    const basicComponents = components.filter((c) => c.is_basic_salary);
    if (basicComponents.length !== 1) {
      return res.status(400).json({
        success: false,
        message: 'Exactly one component must be marked as basic salary.',
      });
    }

    const seen = new Set();
    const incomingIds = new Set();
    const idMap = {};

    // First pass: validate and insert/update each component (except target_component_id)
    for (const comp of components) {
      const trimmedName = comp.name?.trim();
      if (!trimmedName) {
        return res.status(400).json({
          success: false,
          message: 'Component name is required.',
        });
      }

      const key = `${trimmedName.toLowerCase()}::${comp.category}`;
      if (seen.has(key)) {
        return res.status(400).json({
          success: false,
          message: `Duplicate component name '${trimmedName}' found in category '${comp.category}'.`,
        });
      }
      seen.add(key);

      if (!['GROSS', 'EMPLOYEE DEDUCTIONS', 'EMPLOYER CONTRIBUTIONS'].includes(comp.category)) {
        return res.status(400).json({
          success: false,
          message: `Invalid category for '${trimmedName}'.`,
        });
      }

      if (!['BASIC %', 'GROSS %', 'COMPONENT %', 'MANUAL'].includes(comp.calculation_type)) {
        return res.status(400).json({
          success: false,
          message: `Invalid calculation_type for '${trimmedName}'.`,
        });
      }

      if (comp.calculation_type !== 'MANUAL') {
        if (isNaN(comp.percentage)) {
          return res.status(400).json({
            success: false,
            message: `Percentage must be valid for '${trimmedName}'.`,
          });
        }

        if (comp.calculation_type === 'COMPONENT %' && !comp.target_component_id) {
          return res.status(400).json({
            success: false,
            message: `Target component is required for '${trimmedName}'.`,
          });
        }

        if (comp.cap_amount && isNaN(comp.cap_amount)) {
          return res.status(400).json({
            success: false,
            message: `Invalid cap amount for '${trimmedName}'.`,
          });
        }
      }

      let dbRecord = await Payroll_Component_Policies.findByPk(comp?.id, { transaction });

      if (comp.id && dbRecord) {

        await dbRecord.update(
          {
            name: trimmedName,
            is_basic_salary: comp.is_basic_salary || false,
            calculation_type: comp.calculation_type,
            percentage: comp.percentage || null,
            cap_amount: comp.cap_amount || null,
            category: comp.category,
            is_active: comp.is_active,
            order: comp.order,
            target_component_id: comp.target_component_id || null,
          },
          { transaction }
        );
      } else {
        // Insert new
        const existing = await Payroll_Component_Policies.findOne({
          where: {
            name: trimmedName,
            category: comp.category,
          },
          transaction,
        });

        if (existing) {
          return res.status(400).json({
            success: false,
            message: `Component '${trimmedName}' already exists in category '${comp.category}'.`,
          });
        }

        dbRecord = await Payroll_Component_Policies.create(
          {
            name: trimmedName,
            is_basic_salary: comp.is_basic_salary || false,
            calculation_type: comp.calculation_type,
            percentage: comp.percentage || null,
            cap_amount: comp.cap_amount || null,
            category: comp.category,
            is_active: comp.is_active,
            order: comp.order,
            target_component_id: comp.target_component_id || null,
          },
          { transaction }
        );
      }

      incomingIds.add(dbRecord.id);
      idMap[key] = dbRecord.id;
    }

    // Second pass: update target_component_id
    for (const comp of components) {
      if (comp.calculation_type === 'COMPONENT %' && comp.target_component_id) {
        const sourceKey = `${comp.name.trim()}::${comp.category}`;
        const sourceId = idMap[sourceKey];
        const targetId = idMap[comp.target_component_id] || comp.target_component_id;

        if (sourceId && targetId) {
          await Payroll_Component_Policies.update(
            { target_component_id: targetId },
            { where: { id: sourceId }, transaction }
          );
        }
      }
    }

    // Deactivate removed components
    await Payroll_Component_Policies.update(
      { is_active: false },
      {
        where: {
          is_active: true,
          id: { [Op.notIn]: Array.from(incomingIds) },
        },
        transaction,
      }
    );

    await transaction.commit();
    res.status(200).json({
      success: true,
      message: 'Payroll component policies updated successfully.',
    });
  } catch (err) {
    await transaction.rollback();
    console.error('Error updating payroll component policies:', err);
    res.status(500).json({
      success: false,
      message: 'Failed to update payroll component policies.',
    });
  }
};

const getPayrollComponentPolicies = async (req, res) => {
    try {
        const policies = await Payroll_Component_Policies.findAll({
            order: [['order', 'ASC']],
            include: [
                {
                    model: Payroll_Component_Policies,
                    as: 'targetComponent'
                }
            ]
        });

        const formattedPolicies = policies.map(policy => ({
            id: policy?.id,
            name: policy?.name,
            is_basic_salary: policy?.is_basic_salary,
            calculation_type: policy?.calculation_type,
            percentage: policy?.percentage,
            cap_amount: policy?.cap_amount,
            category: policy?.category,
            is_active: policy?.is_active,
            target_component_id: policy?.target_component_id,
            target_component_name: policy?.targetComponent?.name,
            createdAt: policy?.createdAt,
            updatedAt: policy?.updatedAt
        }))

        res.status(200).json({
            success: true,
            data: formattedPolicies
        });
    } catch (error) {
        console.error('Error fetching payroll component policies:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch payroll component policies'
        });
    }
};

const getPayrollDateSettings = async (req, res) => {
    try {
        const settings = await OrganizationPolicies.findOne({
            where: { id: 'default' }
        });

        if (!settings) {
            // Create default settings if they don't exist
            const defaultSettings = await OrganizationPolicies.create({
                id: 'default',
                payroll_cycle_date: 7,
                payroll_verification_days: 2
            });
            return res.status(200).json({
                success: true,
                data: defaultSettings
            });
        }

        res.status(200).json({
            success: true,
            data: settings
        });
    } catch (error) {
        console.error('Error fetching payroll date settings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to fetch payroll date settings'
        });
    }
};

const updatePayrollDateSettings = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { cycle_day, verification_days } = req.body;

        // Validate input
        if (!cycle_day || cycle_day < 1 || cycle_day > 28) {
            return res.status(400).json({
                success: false,
                message: 'Cycle day must be between 1 and 28'
            });
        }

        if (!verification_days || verification_days < 1 || verification_days > 7) {
            return res.status(400).json({
                success: false,
                message: 'Verification days must be between 1 and 7'
            });
        }

        const [settings] = await OrganizationPolicies.upsert({
            id: 'default',
            payroll_cycle_date: cycle_day,
            payroll_verification_days: verification_days
        }, { transaction });

        await transaction.commit();

        res.status(200).json({
            success: true,
            message: 'Payroll date settings updated successfully',
            data: settings
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Error updating payroll date settings:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update payroll date settings'
        });
    }
};

module.exports = { 
    generatePayroll,
    updatePayrollComponentPolicies,
    getPayrollComponentPolicies,
    getPayrollDateSettings,
    updatePayrollDateSettings
};