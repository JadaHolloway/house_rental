const pool = require("../database")

const getRequestById = async (requestId) => {
  const [rows] = await pool.query(
    'SELECT * FROM requests WHERE request_id = ?',
    [requestId]
  );
  return rows[0];
};

const submitMaintenanceRequest = async (residentRequestData, requestData) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [reqResult] = await conn.query(
      `
      INSERT INTO requests (
        resident_id,
        unit_id,
        requested_date,
        status_id,
        assigned_worker_id
      )
      VALUES (?, ?, CURDATE(), ?, NULL)
      `,
      [
        residentRequestData.resident_id,
        residentRequestData.unit_id,
        1 
      ]
    );

    const requestId = reqResult.insertId;

    const priority           = requestData.urgency || 'Low';
    const category           = requestData.category || 'Other';
    const location           = requestData.location || 'Other';
    const description        = requestData.notes || requestData.description || '';
    const accessInstructions = requestData.accessInstructions || '';

    let permissionToEnter;
    const p = String(requestData.permissionToEnter || '').toLowerCase();

    if (p === 'yes' || p === 'y' || p === 'true' || p === '1') {
      permissionToEnter = 'Yes';
    } else if (p === 'no' || p === 'n' || p === 'false' || p === '0') {
      permissionToEnter = 'No';
    } else {
      permissionToEnter = 'Yes';
    }

    const attachmentPath = requestData.attachmentPath || null;

    await conn.query(
      `
      INSERT INTO request_properties (
        request_id,
        priority,
        category,
        location,
        request_description,
        access_instructions,
        permission_to_enter,
        attachment_path,
        created_at
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, NOW())
      `,
      [
        requestId,
        priority,
        category,
        location,
        description,
        accessInstructions,
        permissionToEnter,
        attachmentPath
      ]
    );

    await conn.commit();
    return await getRequestById(requestId);
  } catch (err) {
    await conn.rollback();
    console.error('Error in submitMaintenanceRequest:', err);
    throw err;
  } finally {
    conn.release();
  }
};

const viewAppointments = async (residentId) => {
  const connection = await pool.getConnection()
  try {
    const [viewAppointmentsRes] = await connection.query(
      `
      SELECT *
      FROM appointments a
      WHERE a.resident_id = ?
      `,
      [residentId]
    );

    console.log("viewAppointments:", viewAppointmentsRes);
    return viewAppointmentsRes;
  } catch (err) {
    console.error("Error viewing appointments: ", err);
    throw err;
  } finally {
    connection.release();
  }
};

const bookAppointment = async (
  residentId,
  unitId,
  appointmentDate,
  appointmentTime,
  appointmentEndTime,
  appointmentType,
  appointmentNotes
) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [bookAppointmentRes] = await connection.query(
      `
      INSERT INTO appointments (
        resident_id,
        unit_id,
        appointment_date,
        appointment_time,
        appointment_end_time,
        appointment_type,
        appointment_notes
      ) 
      VALUES (?, ?, ?, ?, ?, ?, ?);
      `,
      [
        residentId,
        unitId,
        appointmentDate,
        appointmentTime,
        appointmentEndTime,
        appointmentType,
        appointmentNotes
      ]
    );

    console.log("bookAppointment:", bookAppointmentRes);

    await connection.commit();
    return bookAppointmentRes.insertId;
  } catch (err) {
    console.error("Error booking appointment: ", err);
    try {
      await connection.rollback();
    } catch (rollBackErr) {
      console.error("Error rolling back booking appointment", rollBackErr);
    }
    throw err;
  } finally {
    connection.release();
  }
};

module.exports = {
  getRequestById,
  submitMaintenanceRequest,
  viewAppointments,
  bookAppointment,
};
