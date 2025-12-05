const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware.js');

const {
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
} = require('../controllers/resident.controller.js');

router.get('/home/:id', authenticateToken, getResidentHome);
router.post('/home/maintenance-request', authenticateToken, createMaintenanceRequest);
router.get('/home/payment-history/:residentId', authenticateToken, getResPaymentHistory);
router.post('/home/payments', authenticateToken, processPaymentController);
router.get('/home/payment-outstanding/:residentId', authenticateToken, getResidentOutstandingBalance);
router.get('/home/payment-monthlybills/:residentId', authenticateToken, getMonthlyBillsController);

router.get('/home/messages/:residentId', authenticateToken, getResidentMessages);
router.get('/home/messages-unread/:residentId', authenticateToken, getResidentUnreadCount);
router.patch('/home/messages/:id/read', authenticateToken, markMessageRead);

router.get(
  '/home/analytics/avg-time-to-pay',
  authenticateToken,
  getAvgTimeToPayController
);

router.get(
  '/home/analytics/bill/:billType',
  authenticateToken,
  getBillAnalyticsController
);

router.get(
  '/home/appointments/:residentId',
  authenticateToken,
  getResidentAppointments
);

router.post(
  '/home/appointments',
  authenticateToken,
  bookAppointmentController
);





module.exports = router;
