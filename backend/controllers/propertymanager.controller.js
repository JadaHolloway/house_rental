// controllers/propertymanager.controller.js
const {
  getResidents,
  newResident,
  deleteUser,
  insertBill  // ADD THIS IMPORT
} = require('../config/propertyowner.database.js');

// GET all residents
const getAllResidents = async (req, res) => {
  try {
    const residents = await getResidents();
    res.json(residents);
  } catch (err) {
    console.error('Error fetching residents:', err);
    res.status(500).json({ message: 'Error fetching residents' });
  }
};

// POST new resident
const createResident = async (req, res) => {
  const { userData, residentData } = req.body;

  try {
    await newResident(userData, residentData);
    res.status(201).json({ message: 'Resident created' });
  } catch (err) {
    console.error('Error in POST /residents:', err);
    res.status(500).json({ message: 'Error creating resident' });
  }
};

// DELETE user (cascade deletes resident)
const removeUser = async (req, res) => {
  const { id } = req.params;

  try {
    await deleteUser(id);
    res.status(200).json({ message: 'User deleted' });
  } catch (err) {
    if (err.message === 'User not found') {
      return res.status(404).json({ message: err.message });
    }
    console.error('Error in DELETE /users:', err);
    res.status(500).json({ message: 'Error deleting user' });
  }
};

// ADD THIS FUNCTION
// POST bill 
const createBill = async (req, res) => {
  const { unit_id, resident_id, bill_type, total_amount, due_date } = req.body;

  try {
    // Validation
    if (!unit_id || !resident_id || !bill_type || !total_amount || !due_date) {
      return res.status(400).json({ message: "Missing required fields" });
    }
    
    const validTypes = ['rent', 'water', 'electric', 'maintenance', 'other'];
    if (!validTypes.includes(bill_type)) {
      return res.status(400).json({ message: "Invalid bill_type" });
    }

    const billData = {
      unit_id,
      resident_id,
      bill_type,
      total_amount,
      due_date
    };

    const result = await insertBill(billData);
    res.status(201).json({ 
      message: 'Bill created successfully',
      bill_id: result.billId
    });
  } catch (err) {
    console.error('Error in POST /pm/bills:', err);
    res.status(500).json({ message: 'Error creating bill' });
  }
};

module.exports = {
  getAllResidents,
  createResident,
  removeUser,
  createBill  // ADD THIS EXPORT
};