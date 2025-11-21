const pool = require('./database.js')

const getResidents = async () => {
    try {
        const [result] = await pool.query(`
            SELECT *
            FROM residents
            INNER JOIN users
            ON residents.user_id=users.user_id
        `)
        console.log(result)
        return result;
    } catch (err) {
        console.error("Error: ", err)
    }
}

const getResident = async (id) => {
    const conn = await pool.getConnection();
    try {
        const [result] = await conn.query(`
            SELECT *
            FROM residents
            INNER join users
            ON residents.user_id=users.user_id
            WHERE residents.resident_id = ?`,
            [id]
        )
        console.log(result)
        return result;
    } catch (err) {
        await conn.rollback()
        console.error("Error: ", err)
        throw err
    } finally {
        conn.release();
    }
}

const newResident = async (userData, residentData) => {
    const conn = await pool.getConnection();
    try {
        await conn.beginTransaction();

        const [userResult] = await conn.query(`
            INSERT into users (name, phone_number, email, password_hash, username, date_joined, status_id)
            VALUES (?, ?, ?, ?, ?, NOW(), ?)
        `, [userData.name, userData.phone_number, userData.email, userData.password_hash, userData.username, userData.status_id]
        )

        const userId = userResult.insertId;

        const [residentResult] = await conn.query(`
            INSERT into residents (user_id, unit_id, lease, is_insured, move_in_date, move_out_date)
            VALUES (?, ?, ?, ?, ?, ?)
            `, 
            [userId, null, residentData.lease, residentData.is_insured, residentData.move_in_date, residentData.move_out_date]
        )

        await conn.commit()

        const residentId = residentResult.insertId;
        
        return await getResident(residentId);

    } catch (err) {
        await conn.rollback();
        console.error("Error: ", err)
        throw err
    } finally {
        conn.release();
    }
}

const deleteUser = async (id) => {
    const conn = await pool.getConnection();

    try {
        await conn.beginTransaction();

        const [userResult] = await conn.query(`
            DELETE FROM users
            WHERE user_id = ?
            `, [id])
        if (userResult.affectedRows === 0) throw new Error('User not found');

        await conn.commit();

        console.log(userResult)
    } catch (err) {
        await conn.rollback();
        console.error("Error: ", err)
        throw err
    } finally {
        conn.release()
    }
}

// ADD THIS FUNCTION
const insertBill = async (billData) => {
    const conn = await pool.getConnection();
    
    try {
        await conn.beginTransaction();

        const [result] = await conn.execute(
            `INSERT INTO bills 
             (unit_id, resident_id, bill_type, total_amount, due_date, date_issued, status)
             VALUES (?, ?, ?, ?, ?, CURDATE(), 'unpaid')`,
            [
                billData.unit_id,
                billData.resident_id,
                billData.bill_type,
                billData.total_amount,
                billData.due_date
            ]
        );

        await conn.commit();
        return { billId: result.insertId };
    } catch (err) {
        await conn.rollback();
        console.error("Error creating bill:", err);
        throw err;
    } finally {
        conn.release();
    }
};

module.exports = {
    getResidents,
    newResident,
    deleteUser,
    insertBill
}