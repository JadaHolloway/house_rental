const {
  getResPayInfo,
  submitMaintenanceRequest,
  getPaymentHistoryByResidentId,
  getResidentBalance,
  getMonthlyBills,
  processPayment,
  viewAppointments,
  bookAppointment,
  avgTimeToPay,
  getBillAnalytics,

} = require('../config/resident.database.js'); 



const {
  getUsersMessages,
  getUnreadMessageCount,
  updateMessageReadStatus,
} = require('../config/messages.database');

const pool = require('../config/database'); 

const getUserIdForResident = async (residentId) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(
      `SELECT user_id FROM residents WHERE resident_id = ?`,
      [residentId]
    );
    if (!rows.length) {
      throw new Error('Resident not found');
    }
    return rows[0].user_id;
  } finally {
    conn.release();
  }
};

const getResidentMessages = async (req, res) => {
  const { residentId } = req.params;
  try {
    const userId = await getUserIdForResident(residentId);
    const messages = await getUsersMessages(userId);
    res.json(messages);
  } catch (err) {
    console.error('Error fetching resident messages:', err);
    if (err.message === 'Resident not found') {
      return res.status(404).json({ message: 'Resident not found' });
    }
    res.status(500).json({ message: 'Error fetching messages' });
  }
};

const getResidentUnreadCount = async (req, res) => {
  const { residentId } = req.params;
  try {
    const userId = await getUserIdForResident(residentId);
    const unread = await getUnreadMessageCount(userId);
    res.json({ unread_messages: unread });
  } catch (err) {
    console.error('Error fetching unread count:', err);
    if (err.message === 'Resident not found') {
      return res.status(404).json({ message: 'Resident not found' });
    }
    res.status(500).json({ message: 'Error fetching unread count' });
  }
};

const markMessageRead = async (req, res) => {
  const { id } = req.params;
  try {
    await updateMessageReadStatus(id);
    res.json({ success: true });
  } catch (err) {
    console.error('Error updating message status:', err);
    res.status(500).json({ message: 'Error updating message status' });
  }
};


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
    console.error('error fetching payment history: ', err);
    res.status(500).json({ message: 'Error fetching payment history' });
  }
};

const getResidentOutstandingBalance = async (req, res) => {
  const { residentId } = req.params;

  try {
    const outstandingBalance = await getResidentBalance(residentId);
    res.json(outstandingBalance);
  } catch (err) {
    console.error('Error fetching resident outstanding balance: ', err);
    res.status(500).json({ message: 'Error fetching resident outstanding balance' });
  }
};

const getMonthlyBillsController = async (req, res) => {
  const { residentId } = req.params;

  try {
    const monthlyBills = await getMonthlyBills(residentId);
    res.json(monthlyBills);
  } catch (err) {
    console.error('Error fetching monthly bills: ', err);
    res.status(500).json({ message: 'Error fetching monthly bills' });
  }
};

const processPaymentController = async (req, res) => {
  const { bill_id, resident_id, amount_paid, payment_method, note } = req.body;

  try {
    if (!bill_id || !resident_id || !amount_paid) {
      return res.status(400).json({ message: 'Missing required fields' });
    }

    if (amount_paid <= 0) {
      return res.status(400).json({ message: 'Payment amount must be positive' });
    }

    const paymentData = {
      bill_id,
      resident_id,
      amount_paid,
      payment_method: payment_method || 'card',
      note: note || null,
    };

    const result = await processPayment(paymentData);

    res.status(201).json({
      message: 'Payment processed successfully',
      payment_id: result.payment_id,
      bill_status: result.bill_status,
      amount_remaining: result.amount_remaining,
    });
  } catch (err) {
    console.error('Error making payment:', err);

    if (err.message.includes('not found')) {
      return res.status(404).json({ message: err.message });
    }
    if (err.message.includes('exceeds') || err.message.includes('belong')) {
      return res.status(400).json({ message: err.message });
    }

    res.status(500).json({ message: 'Error processing payment' });
  }
};

const getAvgTimeToPayController = async (req, res) => {
  try {
    const result = await avgTimeToPay();
    res.json(result); 
  } catch (err) {
    console.error("Error in getAvgTimeToPayController:", err);
    res.status(500).json({ message: "Error fetching average time to pay" });
  }
};

const getBillAnalyticsController = async (req, res) => {
  const { billType } = req.params;

  try {
    const result = await getBillAnalytics(billType);
    res.json(result); 
  } catch (err) {
    console.error("Error in getBillAnalyticsController:", err);
    res.status(500).json({ message: "Error fetching bill analytics" });
  }
};

const getResidentAppointments = async (req, res) => {
  const { residentId } = req.params;
  try {
    const appointments = await viewAppointments(residentId);
    res.json(appointments);
  } catch (err) {
    console.error("Error fetching resident appointments:", err);
    res.status(500).json({ message: "Error fetching appointments" });
  }
};

const bookAppointmentController = async (req, res) => {
  try {
    const {
      resident_id,
      unit_id,
      appointment_date,
      appointment_time,
      appointment_end_time,
      appointment_type,
      appointment_notes,
    } = req.body;

    if (!resident_id || !unit_id || !appointment_date || !appointment_time) {
      return res.status(400).json({ message: "Missing required fields" });
    }

    const appointmentId = await bookAppointment(
      resident_id,
      unit_id,
      appointment_date,
      appointment_time,
      appointment_end_time || null,
      appointment_type || "General",
      appointment_notes || ""
    );

    res.status(201).json({
      message: "Appointment booked successfully",
      appointment_id: appointmentId,
    });
  } catch (err) {
    console.error("Error booking appointment:", err);
    res.status(500).json({ message: "Error booking appointment" });
  }
};

module.exports = {
  getResidentHome,
  createMaintenanceRequest,
  getResPaymentHistory,
  getResidentOutstandingBalance,
  getMonthlyBillsController,
  processPaymentController,
  getResidentMessages,
  getResidentUnreadCount,
  markMessageRead,
  getAvgTimeToPayController,
  getBillAnalyticsController,
  getResidentAppointments,
  bookAppointmentController,
};
