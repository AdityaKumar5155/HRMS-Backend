const { Payrolls, sequelize, Payroll_Components } = require('../models');

const generatePayroll = async (req, res) => {
    try {
      const { email, payroll_fields, payroll_values } = req.body;
      const transaction = await sequelize.transaction();
  
      try {
        const payroll = await Payrolls.create({
          payroll_email : email
        },{transaction});
  
        const payrollComponents = []
        for(let i=0; i<payroll_fields.length; i++){
          payrollComponents.push({
            payroll_id : payroll.id,
            payroll_field : payroll_fields[i],
            payroll_value : payroll_values[i]
          })
        }
  
        await Payroll_Components.bulkCreate(payrollComponents, {transaction})
  
        await transaction.commit();
        
    
        res.status(200).json({ message: 'Payroll generated successfully', payroll, success: true });
      } catch (err) {
        await transaction.rollback();
        console.error("Transaction failed:", err);
        throw new Error({ message: err.message });
      }
    } catch (err) {
      res.status(500).json({ message: 'Error generating payroll', error: err.message });
    }
  };

module.exports = { generatePayroll };