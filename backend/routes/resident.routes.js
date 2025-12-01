const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware.js');

const {
  getResidentHome,
  createMaintenanceRequest,
  getResPaymentHistory,
  getResidentOutstandingBalance,
  getMonthlyBillsController,
  processPaymentController  
} = require('../controllers/resident.controller.js');

// Protected routes
router.get('/res/home/:id', authenticateToken, getResidentHome);
router.post('/res/home/maintenance-request', authenticateToken, createMaintenanceRequest);
router.get('/res/home/payment-history/:residentId', authenticateToken, getResPaymentHistory);
router.post('/res/home/payments', authenticateToken, processPaymentController);
router.get('/res/home/payment-outstanding/:residentId', authenticateToken, getResidentOutstandingBalance);
router.get('/res/home/payment-monthlybills/:residentId', authenticateToken, getMonthlyBillsController);

module.exports = router;
