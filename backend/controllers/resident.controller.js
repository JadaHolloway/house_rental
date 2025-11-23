// controllers/resident.controller.js
const {
  getResPayInfo,
  submitMaintenanceRequest,
  getPaymentHistoryByResidentId,
  getResidentBalance,
  getMonthlyBills,
  processPayment
} = require('../config/resident.database.js');

// GET resident payment & home info
const getResidentHome = async (req, res) => {
  const { id } = req.params;

  try {
    const resPayInfo = await getResPayInfo(id);
    res.json(resPayInfo);
  } catch (err) {
    console.error('Error fetching resident payment info:', err);
    res.status(500).json({ message: 'Error fetching resident home data' });
  }
};

// POST maintenance request
const createMaintenanceRequest = async (req, res) => {
  const { residentRequestData, requestData } = req.body;

  try {
    const newRequest = await submitMaintenanceRequest(residentRequestData, requestData);
    res.status(201).json(newRequest);
  } catch (err) {
    console.error('Error submitting maintenance request:', err);
    res.status(500).json({ message: 'Error submitting maintenance request' });
  }
};


const getResPaymentHistory = async (req, res) => {

  const { residentId } = req.params;

  try {
    const paymentHistory = await getPaymentHistoryByResidentId(residentId);
    res.json(paymentHistory);
  } catch (err) {

    console.error("error fetching payment history: ", err);
    res.status(500).json({ message: "Error fetching payment history" });
  }


}


const getResidentOutstandingBalance = async (req, res) => {

  const {residentId} = req.params;

  try {
    const outstandingBalance = await getResidentBalance(residentId);
    res.json(outstandingBalance);
  } catch (err) {
    console.error("Error fetching resident outstanding balance: ", err);
    res.status(500).json({ message: "Error fetching resident outstanding balance" });
  }
}


const getMonthlyBillsController = async (req, res) => {

  const { residentId } = req.params;

  try {

    const monthlyBills = await getMonthlyBills(residentId);
    res.json(monthlyBills);

  } catch (err) {

    console.error("Error fetching monthly bills: ", err);
    res.status(500).json({ message: "Error fetching monthly bills" });
  }
}

const processPaymentController = async (req, res) => {
  const { bill_id, resident_id, amount_paid, payment_method, note } = req.body;
  
  try {
    // Validation
    if (!bill_id || !resident_id || !amount_paid) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    
    if (amount_paid <= 0) {
      return res.status(400).json({ message: "Payment amount must be positive" });
    }

    const paymentData = {
      bill_id,
      resident_id,
      amount_paid,
      payment_method: payment_method || 'card',
      note: note || null
    };

    const result = await processPayment(paymentData);  // Call database function
    
    res.status(201).json({
      message: "Payment processed successfully",
      payment_id: result.payment_id,
      bill_status: result.bill_status,
      amount_remaining: result.amount_remaining
    });
    
  } catch (err) {
    console.error("Error making payment:", err);
    
    if (err.message.includes("not found")) {
      return res.status(404).json({ message: err.message });
    }
    if (err.message.includes("exceeds") || err.message.includes("belong")) {
      return res.status(400).json({ message: err.message });
    }
    
    res.status(500).json({ message: "Error processing payment" });
  }
};

module.exports = {
  getResidentHome,
  createMaintenanceRequest,
  getResPaymentHistory,
  getResidentOutstandingBalance,
  getMonthlyBillsController,
  processPaymentController
};
