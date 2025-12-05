const pool = require('../database')

const viewAppointments = async () => {

    const connection = await pool.getConnection()
    try {
        
        const [viewAppointmentsRes] = await connection.query(`
            SELECT *
            FROM appointments a
            WHERE a.status = 0
        `)

        console.log(viewAppointmentsRes)
        return viewAppointmentsRes

    } catch (e) {
        console.error("Error viewing appointments: ", err)
    } finally {
        connection.release()
    }

}

const viewPastAppointments = async () => {

    const connection = await pool.getConnection()
    try {
        
        const [viewPastAppointmentsRes] = await connection.query(`
            SELECT *
            FROM appointments a
            WHERE a.status = 1
        `)

        console.log(viewPastAppointmentsRes)
        return viewPastAppointmentsRes

    } catch (e) {
        console.error("Error viewing appointments: ", e)
    } finally {
        connection.release()
    }

}

const closeAppointment = async (appointmentId, closeType, closeNotes) => {

    const connection = await pool.getConnection()

    try {

        await connection.beginTransaction()

        const [updateAppointmentResult] = await connection.query(`
            UPDATE appointments a
            SET status = 1, updated_at = NOW()
            WHERE a.appointment_id = ?
        `, [appointmentId])

        console.log(updateAppointmentResult)

        const [insertClosedAppointmentRes] = await connection.query(`
            INSERT INTO closed_appointments (appointment_id, final_status, closing_notes)
            VALUES (?, ?, ?);
        `, [appointmentId, closeType, closeNotes])

        console.log(insertClosedAppointmentRes)

        await connection.commit()

    } catch (e) {
        console.error("Error close: ", e)

        try {
            await connection.rollback()
        } catch (rollbackE) {
            console.error(rollbackE)
        }
    } finally {
        connection.release()
    }
}

const nextAppointment = async () => {
    const connection = await pool.getConnection();

    try {

        const [nextAppointRes] = await connection.query(`
            SELECT *
            FROM appointments
            WHERE status = 0
              AND CONCAT(appointment_date, ' ', appointment_time) = (
                  SELECT MIN(CONCAT(appointment_date, ' ', appointment_time))
                  FROM appointments
                  WHERE status = 0
                    AND appointment_date >= CURDATE()
              )
        `);

        console.log(nextAppointRes);
        return nextAppointRes;

    } catch (e) {
        console.error("Error getting next appointment: ", e);
    } finally {
        connection.release();
    }
};

const main =  async () => {

    try {
        await nextAppointment()
        //await closeAppointment(2, "completed", "Completed as planned")
    } catch (e) {
        console.error(e)
    }
}

main()