const {
  createBooking,
  cancelBooking,
  getUserBookings,
  getAllBookings
} = require("../config/bookings.database");

const {
  findUserByUsername,
  findResidentIdByUserId,
} = require("../config/auth.db");


const getMyBookings = async (req, res) => {

  try {
    const userId = req.user.userId || req.user.user_id;

    const bookings = await getUserBookings(userId);
    res.json(bookings);
  } catch (err) {
    console.error("Error fetching bookings:", err);
    res.status(500).json({ message: "Error fetching bookings" });
  }
};

const createBookingController = async (req, res) => {
  try {
    const roleId = req.user.roleId || req.user.role_id;
    const currentUserId = req.user.userId || req.user.user_id;

    const {
      resident_username,      
      resident_id: bodyResidentId, 
      unit_id,
      pm_id: bodyPmId,       
      assigned_worker_id,
      appointment_date,
      appointment_time,
      appointment_end_time,
      appointment_type,
      appointment_notes,
      request_id,
    } = req.body;

    let resident_id = bodyResidentId || null;

    if (resident_username) {
      const user = await findUserByUsername(resident_username);
      if (!user) {
        return res
          .status(404)
          .json({ message: "Resident username not found." });
      }

      if (user.role_id !== 3) {
        return res.status(400).json({
          message: "Provided username does not belong to a resident.",
        });
      }

      const residentIdFromUser = await findResidentIdByUserId(user.user_id);
      if (!residentIdFromUser) {
        return res.status(404).json({
          message: "No resident record found for that username.",
        });
      }

      resident_id = residentIdFromUser;
    }

    if (!resident_id && req.user.residentId) {
      resident_id = req.user.residentId;
    }

    if (!resident_id) {
      return res.status(400).json({
        message:
          "Resident not specified. Provide resident_username or ensure the token contains residentId.",
      });
    }

    let pm_id = bodyPmId ?? null;

    if (roleId === 1) {
      pm_id = currentUserId;
    }

    if (!appointment_date || !appointment_time || !appointment_type) {
      return res.status(400).json({
        message:
          "appointment_date, appointment_time, and appointment_type are required",
      });
    }

    const bookingData = {
      resident_id,
      unit_id: unit_id ?? null,
      pm_id, 
      assigned_worker_id: assigned_worker_id ?? null,
      appointment_date,
      appointment_time,
      appointment_end_time: appointment_end_time ?? null,
      appointment_type,
      appointment_notes: appointment_notes ?? null,
      request_id: request_id ?? null,
    };

    const result = await createBooking(bookingData);

    res.status(201).json({
      message: "Booking created successfully",
      appointment_id: result.appointment_id,
    });
  } catch (err) {
    console.error("Error creating booking:", err);
    res.status(500).json({ message: "Error creating booking" });
  }
};

const cancelBookingController = async (req, res) => {
  try {
    const { appointmentId } = req.params;
    const { closing_notes } = req.body || {};

    if (!appointmentId) {
      return res.status(400).json({ message: "appointmentId is required" });
    }

    await cancelBooking(appointmentId, closing_notes || null);

    res.json({
      success: true,
      message: "Booking cancelled (not deleted)",
    });
  } catch (err) {
    console.error("Error cancelling booking:", err);
    res.status(500).json({ message: "Error cancelling booking" });
  }
};

const getAllBookingsForManagers = async (req, res) => {
  try {
    const roleId = req.user.roleId || req.user.role_id;

    if (roleId !== 1) {
      return res
        .status(403)
        .json({ message: "Forbidden: only property managers can view all appointments." });
    }

    const bookings = await getAllBookings();
    res.json(bookings);
  } catch (err) {
    console.error("Error fetching all bookings for PM:", err);
    res.status(500).json({ message: "Error fetching all bookings" });
  }
};

module.exports = {
  getMyBookings,
  createBookingController,
  cancelBookingController,
  getAllBookingsForManagers,   
};
