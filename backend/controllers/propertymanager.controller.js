const {
  insertBill,
  postBillForAllUnits,
  getBill,
  getResidents,
  newResident,
  deleteUser,
  getAllUnits,
  getFullyOccupiedUnits,
  getUnitsWithAvailability,
  getUnitsByBeds,
  getResidentsForUnit,
  getMaintenanceWorkers,
  getMaintenanceWorker,
  newMaintenanceWorker,
  getPropertyManagers,
  getPropertyManager,
  newPropertyManager,
  getQuarterlyOccupancyAnalytics,
  getMonthlyProfit,
  getAverageDailyMessages,
} = require('../config/propertyowner.database');

const bcrypt = require("bcrypt");
// ========================= Residents ========================= //

const getAllResidents = async (req, res) => {
  try {
    const residents = await getResidents();
    res.json(residents);
  } catch (err) {
    console.error('Error fetching residents:', err);
    res.status(500).json({ message: 'Error fetching residents' });
  }
};

const createResident = async (req, res) => {
  try {
    const { userData, residentData } = req.body;

    if (!userData || !residentData) {
      return res
        .status(400)
        .json({ message: "userData and residentData are required." });
    }

    const {
      name,
      phone_number,
      email,
      username,
      password,       
      password_hash,  
      status_id,
    } = userData;

    const rawPassword = password || password_hash;

    if (!name || !email || !username || !rawPassword) {
      return res.status(400).json({
        message: "name, email, username, and password are required on userData.",
      });
    }

    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const dbUserData = {
      name,
      phone_number: phone_number || null,
      email,
      username,
      password_hash: hashedPassword,   
      status_id: status_id ?? 1,       
    };

    const {
      lease,
      is_insured,
      move_in_date,
      move_out_date,
    } = residentData;

    const dbResidentData = {
      lease: lease || null,
      is_insured: is_insured ? 1 : 0,         
      move_in_date: move_in_date || null,
      move_out_date: move_out_date || null,
    };

    const createdRows = await newResident(dbUserData, dbResidentData);
    const created = Array.isArray(createdRows) ? createdRows[0] : createdRows;

    res.status(201).json({
      message: "Resident created",
      resident: created,
    });
  } catch (err) {
    console.error("Error in POST /pm/residents:", err);

    if (err.code === "ER_DUP_ENTRY") {
      return res
        .status(409)
        .json({ message: "Username or email already exists." });
    }

    res.status(500).json({ message: "Error creating resident" });
  }
};

const removeUser = async (req, res) => {
  const { id } = req.params;

  try {
    await deleteUser(id);
    res.status(200).json({ message: 'User deleted' });
  } catch (err) {
    if (err.message === 'User not found') {
      return res.status(404).json({ message: err.message });
    }
    console.error('Error in DELETE /pm/users:', err);
    res.status(500).json({ message: 'Error deleting user' });
  }
};

const createBill = async (req, res) => {
  const { unit_id, resident_id, bill_type, total_amount, due_date } = req.body;

  try {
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

const getAllUnitsController = async (req, res) => {
  try {
    const units = await getAllUnits();
    res.json(units);
  } catch (err) {
    console.error('Error fetching units:', err);
    res.status(500).json({ message: 'Error fetching units' });
  }
};

const getFullyOccupiedUnitsController = async (req, res) => {
  try {
    const units = await getFullyOccupiedUnits();
    res.json(units);
  } catch (err) {
    console.error('Error fetching fully occupied units:', err);
    res.status(500).json({ message: 'Error fetching fully occupied units' });
  }
};

const getUnitsWithAvailabilityController = async (req, res) => {
  try {
    const units = await getUnitsWithAvailability();
    res.json(units);
  } catch (err) {
    console.error('Error fetching available units:', err);
    res.status(500).json({ message: 'Error fetching available units' });
  }
};

const getUnitsByBedsController = async (req, res) => {
  try {
    const { beds } = req.params;
    const bedsInt = parseInt(beds, 10);

    if (Number.isNaN(bedsInt) || bedsInt <= 0) {
      return res.status(400).json({ message: 'Invalid beds value' });
    }

    const units = await getUnitsByBeds(bedsInt);
    res.json(units);
  } catch (err) {
    console.error('Error fetching units by beds:', err);
    res.status(500).json({ message: 'Error fetching units by beds' });
  }
};


const getResidentsForUnitController = async (req, res, next) => {
  try {
    const unitId = parseInt(req.params.unitId, 10);

    if (Number.isNaN(unitId) || unitId <= 0) {
      return res.status(400).json({ message: "Invalid unit_id parameter" });
    }

    const residents = await getResidentsForUnit(unitId);

    return res.json(residents);
  } catch (err) {
    next(err);
  }
};


const postBillsForAllUnitsController = async (req, res) => {
  try {
    const { bill_type, due_date } = req.body;

    if (!bill_type || !due_date) {
      return res.status(400).json({
        message: "bill_type and due_date are required.",
      });
    }


    const createdCount = await postBillForAllUnits(bill_type, due_date);

    return res.status(201).json({
      message: `Created ${createdCount} ${bill_type} bills for all units.`,
      createdCount,
    });
  } catch (err) {
    console.error("Error posting bills for all units:", err);
    return res
      .status(500)
      .json({ message: "Error posting bills for all units." });
  }
};

const getAllMaintenanceWorkersController = async (req, res) => {
  try {

    const workers = await getMaintenanceWorkers();
    res.json(workers);
  } catch (err) {
    console.error("Error in getAllMaintenanceWorkersController:", err);
    res.status(500).json({ message: "Error fetching maintenance workers" });
  }
};

const getMaintenanceWorkerByIdController = async (req, res) => {
  try {
    const { id } = req.params;

    const workerRows = await getMaintenanceWorker(id);

    if (!workerRows || workerRows.length === 0) {
      return res.status(404).json({ message: "Maintenance worker not found" });
    }

    res.json(workerRows[0]);
  } catch (err) {
    console.error("Error in getMaintenanceWorkerByIdController:", err);
    res.status(500).json({ message: "Error fetching maintenance worker" });
  }
};


const createMaintenanceWorkerController = async (req, res) => {
  try {
    const { userData, workerData } = req.body || {};

    console.log("Worker signup body:", req.body);

    if (!userData || !workerData) {
      return res
        .status(400)
        .json({ message: "userData and workerData are required." });
    }

    const {
      name,
      phone_number,
      email,
      username,
      password,             
      status_id: userStatusId,
    } = userData;

    if (!name || !email || !username || !password) {
      return res.status(400).json({
        message:
          "name, email, username, and password are required on userData.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const dbUserData = {
      name,
      phone_number,
      email,
      username,
      password_hash: hashedPassword, 
      status_id: userStatusId ?? 1,
      role_id: 2,                   
    };

    const {
      title,
      employment_type,
      on_call,
      hourly_rate,
      start_date,
      end_date,
      status_id: workerStatusId,
    } = workerData;

    const dbWorkerData = {
      title,
      employment_type,
      on_call: on_call ?? 0,
      hourly_rate: hourly_rate || null,
      start_date: start_date || null,
      end_date: end_date || null,
      status_id: workerStatusId ?? 1,
    };

    const newWorker = await newMaintenanceWorker(dbUserData, dbWorkerData);
    return res.status(201).json(newWorker);
  } catch (err) {
    console.error("Error in createMaintenanceWorkerController:", err);
    return res
      .status(500)
      .json({ message: "Error creating maintenance worker" });
  }
};

const getAllPropertyManagersController = async (req, res) => {
  try {
    const pms = await getPropertyManagers();
    res.json(pms);
  } catch (err) {
    console.error("Error in getAllPropertyManagersController:", err);
    res.status(500).json({ message: "Error fetching property managers" });
  }
};

const getPropertyManagerByIdController = async (req, res) => {
  try {
    const { id } = req.params;
    const rows = await getPropertyManager(id);

    if (!rows || rows.length === 0) {
      return res.status(404).json({ message: "Property manager not found" });
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Error in getPropertyManagerByIdController:", err);
    res.status(500).json({ message: "Error fetching property manager" });
  }
};


const createPropertyManagerController = async (req, res) => {
  try {
    console.log("PM signup body:", req.body);

    const { userData } = req.body || {};
    const { name, phone_number, email, username, password } = userData || {};

    if (!name || !email || !username || !password) {
      return res.status(400).json({
        message: "name, email, username, and password are required",
      });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const pm = await newPropertyManager({
      name,
      phone_number,
      email,
      username,
      password_hash: passwordHash,
      status_id: 1,
      role_id: 1, 
    });

    res.status(201).json(pm);
  } catch (err) {
    console.error("createPropertyManager error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

const getQuarterlyOccupancyAnalyticsController = async (req, res) => {
  try {
    let { year } = req.query;

    if (!year) {
      year = new Date().getFullYear();
    }

    year = Number(year);
    if (Number.isNaN(year)) {
      return res
        .status(400)
        .json({ message: "Invalid year. Please provide a numeric year." });
    }

    const analytics = await getQuarterlyOccupancyAnalytics(year);
    console.log(analytics)
    res.json({
      year,
      ...analytics, 
    });
  } catch (err) {
    console.error("Error in getQuarterlyOccupancyAnalyticsController:", err);
    res
      .status(500)
      .json({ message: "Error fetching quarterly occupancy analytics." });
  }
};

const getMonthlyProfitController = async (req, res) => {
  try {
    let { year, month } = req.query;

    if (!year || !month) {
      return res.status(400).json({
        message:
          "Please provide year and month query params, e.g. ?year=2025&month=11",
      });
    }

    year = Number(year);
    month = Number(month);

    if (Number.isNaN(year) || Number.isNaN(month) || month < 1 || month > 12) {
      return res
        .status(400)
        .json({ message: "Invalid year or month. Month should be 1..12." });
    }

    const result = await getMonthlyProfit(year, month);
    console.log(result)
    res.json(result);
  } catch (err) {
    console.error("Error in getMonthlyProfitController:", err);
    res.status(500).json({ message: "Error calculating monthly profit." });
  }
};

const getAverageDailyMessagesController = async (req, res) => {
  try {
    const result = await getAverageDailyMessages();
    console.log(result)
    res.json(result);
  } catch (err) {
    console.error("Error in getAverageDailyMessagesController:", err);
    res
      .status(500)
      .json({ message: "Error calculating average daily messages." });
  }
};

module.exports = {
  getAllResidents,
  createResident,
  removeUser,
  createBill,
  getAllUnitsController,
  getFullyOccupiedUnitsController,
  getUnitsWithAvailabilityController,
  getUnitsByBedsController,
  getResidentsForUnitController,
  postBillsForAllUnitsController,
  getAllMaintenanceWorkersController,
  getMaintenanceWorkerByIdController,
  createMaintenanceWorkerController,
  getAllPropertyManagersController,
  getPropertyManagerByIdController,
  createPropertyManagerController,
  getQuarterlyOccupancyAnalyticsController,
  getMonthlyProfitController,
  getAverageDailyMessagesController,
  
};
