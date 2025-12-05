const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware.js");

const {
  getMyBookings,
  createBookingController,
  cancelBookingController,
  getAllBookingsForManagers
} = require("../controllers/bookings.controller.js");

router.get("/", authenticateToken, getMyBookings); 
router.post("/", authenticateToken, createBookingController); 
router.post(
  "/:appointmentId/cancel",
  authenticateToken,
  cancelBookingController
); 

router.get(
  "/admin/all",
  authenticateToken,
  getAllBookingsForManagers
);


module.exports = router;
