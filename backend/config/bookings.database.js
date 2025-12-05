const pool = require("./database");


const createBooking = async (bookingData) => {
  const connection = await pool.getConnection();
  try {
    const {
      resident_id = null,
      unit_id = null,
      pm_id = null,
      assigned_worker_id = null,
      appointment_date,
      appointment_time,
      appointment_end_time = null,
      appointment_type,
      appointment_notes = null,
      request_id = null,
    } = bookingData;

    const [result] = await connection.query(
      `
      INSERT INTO appointments (
        resident_id,
        unit_id,
        pm_id,
        assigned_worker_id,
        appointment_date,
        appointment_time,
        appointment_end_time,
        appointment_type,
        appointment_notes,
        status,
        request_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 0, ?)
      `,
      [
        resident_id,
        unit_id,
        pm_id,
        assigned_worker_id,
        appointment_date,
        appointment_time,
        appointment_end_time,
        appointment_type,
        appointment_notes,
        request_id,
      ]
    );

    return {
      appointment_id: result.insertId,
    };
  } catch (err) {
    console.error("Error creating booking:", err);
    throw err;
  } finally {
    connection.release();
  }
};


const cancelBooking = async (appointmentId, closingNotes = null) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [existing] = await connection.query(
      `
      SELECT final_status
      FROM closed_appointments
      WHERE appointment_id = ?
      ORDER BY closed_id DESC
      LIMIT 1
      `,
      [appointmentId]
    );

    if (existing.length === 0 || existing[0].final_status !== "cancelled") {
      await connection.query(
        `
        INSERT INTO closed_appointments (
          appointment_id,
          final_status,
          closing_notes
        )
        VALUES (?, 'cancelled', ?)
        `,
        [appointmentId, closingNotes]
      );
    }

    await connection.query(
      `
      UPDATE appointments
      SET status = 1
      WHERE appointment_id = ?
      `,
      [appointmentId]
    );

    await connection.commit();
    return { success: true };
  } catch (err) {
    console.error("Error cancelling booking:", err);
    try {
      await connection.rollback();
    } catch (rollbackErr) {
      console.error("Rollback failed:", rollbackErr);
    }
    throw err;
  } finally {
    connection.release();
  }
};

const getUserBookings = async (userId) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `
      SELECT
        a.appointment_id,
        a.resident_id,
        a.unit_id,
        a.pm_id,
        a.assigned_worker_id,
        a.appointment_date,
        a.appointment_time,
        a.appointment_end_time,
        a.appointment_type,
        a.appointment_notes,
        a.status AS appointment_status,
        a.request_id,
        a.created_at,
        a.updated_at,
        ca.final_status,
        ca.closing_notes,
        ca.closed_at,
        (ca.final_status = 'cancelled') AS is_cancelled
      FROM appointments a
      LEFT JOIN closed_appointments ca
        ON ca.appointment_id = a.appointment_id
      LEFT JOIN residents r
        ON r.resident_id = a.resident_id
      LEFT JOIN property_managers pm
        ON pm.pm_id = a.pm_id
      LEFT JOIN maintenance_workers mw
        ON mw.worker_id = a.assigned_worker_id
      WHERE r.user_id = ?
         OR pm.user_id = ?
         OR mw.user_id = ?
      ORDER BY a.appointment_date ASC, a.appointment_time ASC
      `,
      [userId, userId, userId]
    );

    return rows;
  } catch (err) {
    console.error("Error retrieving user bookings:", err);
    throw err;
  } finally {
    connection.release();
  }
};


const getAllBookings = async () => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `
      SELECT
        a.appointment_id,
        a.resident_id,
        a.unit_id,
        a.pm_id,
        a.assigned_worker_id,
        a.appointment_date,
        a.appointment_time,
        a.appointment_end_time,
        a.appointment_type,
        a.appointment_notes,
        a.status AS appointment_status,
        a.request_id,
        a.created_at,
        a.updated_at,
        ca.final_status,
        ca.closing_notes,
        ca.closed_at,
        (ca.final_status = 'cancelled') AS is_cancelled,
        -- Optional: resident username, if you have users + residents
        u.username AS resident_name
      FROM appointments a
      LEFT JOIN closed_appointments ca
        ON ca.appointment_id = a.appointment_id
      LEFT JOIN residents r
        ON r.resident_id = a.resident_id
      LEFT JOIN users u
        ON u.user_id = r.user_id
      ORDER BY a.appointment_date ASC, a.appointment_time ASC
      `
    );

    return rows;
  } catch (err) {
    console.error("Error retrieving all bookings (PM):", err);
    throw err;
  } finally {
    connection.release();
  }
};

module.exports = {
  createBooking,
  cancelBooking,
  getUserBookings,
  getAllBookings,         
};

