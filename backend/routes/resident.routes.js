// routes/resident.routes.js
const express = require('express');
const router = express.Router();

const {
  getResidentHome,
  createMaintenanceRequest,
  getResPaymentHistory,
  getResidentOutstandingBalance,
  getMonthlyBillsController,
  processPaymentController  
} = require('../controllers/resident.controller.js');

// Route definitions
router.get('/res/home/:id', getResidentHome);
router.post('/res/home/maintenance-request', createMaintenanceRequest);
router.get('/res/home/payment-history/:residentId', getResPaymentHistory);
router.post('/res/home/payments', processPaymentController)
router.get('/res/home/payment-outstanding/:residentId', getResidentOutstandingBalance);
router.get('/res/home/payment-monthlybills/:residentId', getMonthlyBillsController);


module.exports = router;
