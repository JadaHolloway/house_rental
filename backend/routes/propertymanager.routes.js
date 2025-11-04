// routes/propertymanager.routes.js
const express = require('express');
const router = express.Router();

const {
  getAllResidents,
  createResident,
  removeUser
} = require('../controllers/propertymanager.controller.js');

// Route definitions
router.get('/residents', getAllResidents);
router.post('/residents', createResident);
router.delete('/users/:id', removeUser);

module.exports = router;
