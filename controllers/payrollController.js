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

const updatePayrollComponentPolicies = async (req, res) => {
    const transaction = await sequelize.transaction();
    try {
        const { components } = req.body;
        
        // Validate input
        if (!Array.isArray(components)) {
            return res.status(400).json({
                success: false,
                message: 'Invalid input format. Expected an array of components.'
            });
        }

        // Ensure at least one component is marked as basic salary
        const hasBasicSalary = components.some(comp => comp.is_basic_salary);
        if (!hasBasicSalary) {
            return res.status(400).json({
                success: false,
                message: 'At least one component must be marked as basic salary.'
            });
        }

        // Ensure basic salary component is of type 'Fixed'
        const basicSalaryComponent = components.find(comp => comp.is_basic_salary);
        if (basicSalaryComponent.type !== 'Fixed') {
            return res.status(400).json({
                success: false,
                message: 'Basic salary component must be of Fixed type.'
            });
        }

        // Check for duplicate component names
        const names = components.map(comp => comp.name.trim().toLowerCase());
        const hasDuplicates = names.some((name, index) => names.indexOf(name) !== index);
        if (hasDuplicates) {
            return res.status(400).json({
                success: false,
                message: 'Duplicate component names are not allowed.'
            });
        }

        // Delete existing policies
        await Payroll_Component_Policies.destroy({
            where: {},
            transaction
        });

        // Create new policies
        const policies = components.map(component => ({
            name: component.name.trim(),
            type: component.type,
            is_basic_salary: component.is_basic_salary || false
        }));

        await Payroll_Component_Policies.bulkCreate(policies, {
            transaction
        });

        await transaction.commit();

        res.status(200).json({
            success: true,
            message: 'Payroll component policies updated successfully',
            data: policies
        });
    } catch (error) {
        await transaction.rollback();
        console.error('Error updating payroll component policies:', error);
        res.status(500).json({
            success: false,
            message: 'Failed to update payroll component policies'
        });
    }
};

const getPayrollComponentPolicies = async (req, res) => {
    try {
        const policies = await Payroll_Component_Policies.findAll({
            order: [['createdAt', 'ASC']]
        });

        res.status(200).json({
            success: true,
            data: policies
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