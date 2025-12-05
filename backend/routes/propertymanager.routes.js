const express = require('express');
const router = express.Router();

const authenticateToken = require('../middleware/authMiddleware.js'); // currently unused but fine

const {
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
  getQuarterlyOccupancyAnalyticsController,
  getMonthlyProfitController,
  getAverageDailyMessagesController,
  createPropertyManagerController,
} = require('../controllers/propertymanager.controller.js');


router.get('/residents', getAllResidents);

router.post('/residents', createResident);

router.delete('/users/:id', removeUser);

router.post('/bills', createBill);

router.post(
  "/bills/post-all",
  postBillsForAllUnitsController
);

router.get('/units', getAllUnitsController);

router.get('/units/full', getFullyOccupiedUnitsController);

router.get('/units/available', getUnitsWithAvailabilityController);

router.get('/units/beds/:beds', getUnitsByBedsController);


router.get('/units/:unitId/residents', getResidentsForUnitController);

router.get(
  "/workers",
  authenticateToken,
  getAllMaintenanceWorkersController
);

router.get(
  "/workers/:id",
  authenticateToken,
  getMaintenanceWorkerByIdController
);

router.post(
  "/workers",
  authenticateToken,
  createMaintenanceWorkerController
);

router.get(
  "/pms",
  authenticateToken,
  getAllPropertyManagersController
);

router.get(
  "/pms/:id",
  authenticateToken,
  getPropertyManagerByIdController
);

router.post(
  "/pms",
  authenticateToken,
  createPropertyManagerController
);

router.get(
  "/analytics/occupancy/quarterly",
  authenticateToken,
  getQuarterlyOccupancyAnalyticsController
);

router.get(
  "/analytics/payments/monthly-profit",
  authenticateToken,
  getMonthlyProfitController
);

router.get(
  "/analytics/messages/average-per-day",
  authenticateToken,
  getAverageDailyMessagesController
);

module.exports = router;
