// routes/propertymanager.routes.js
const express = require('express');
const router = express.Router();

const {
  getAllResidents,
  createResident,
  removeUser,
  createBill
} = require('../controllers/propertymanager.controller.js');

// Route definitions
router.get('/residents', getAllResidents);
router.post('/residents', createResident);
router.delete('/users/:id', removeUser);
router.post('/pm/bills', createBill);

module.exports = router;