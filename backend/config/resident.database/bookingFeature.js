const pool = require("../database")


const viewAppointments = async (residentId) => {

    const connection = await pool.getConnection()
    try {
        
        const [viewAppointmentsRes] = await connection.query(`
            SELECT *
            FROM appointments a
            WHERE a.resident_id = ?
        `, [residentId])

        console.log(viewAppointmentsRes)
        return viewAppointmentsRes

    } catch (e) {
        console.error("Error viewing appointments: ", err)
    } finally {
        connection.release()
    }

}
const bookAppointment = async (
            residentId, unitId, 
            appointmentDate, appointmentTime, 
            appointmentEndTime, appointmentType, appointmentNotes) => {

    const connection = await pool.getConnection()
    try {

        await connection.beginTransaction();

        const [bookAppointmentRes] = await connection.query(`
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
        `, [residentId, unitId, 
            appointmentDate, appointmentTime, 
            appointmentEndTime, appointmentType, appointmentNotes])


        console.log(bookAppointmentRes)

        await connection.commit();
        return bookAppointmentRes.insertId

    } catch (err) {
        console.error("Error booking appointment: ", err)

        try {
            await connection.rollback()
        } catch (rollBackErr) {
            console.error("Error rolling back booking appointment")
        }
    } finally {
        connection.release()
    }
}


const main =  async () => {

    try {

        



        //await viewAppointments(7)

    } catch (e) {
        console.error(e)
    }
}

main()