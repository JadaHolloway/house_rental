const pool = require('./database.js')

const getResPayInfo = async (residentId) => {

    const conn = await pool.getConnection();

    try {
        const [result] = await conn.query(`
            SELECT *
            FROM residents
            INNER JOIN users
                ON residents.user_id=users.user_id
            INNER JOIN payments
                on residents.resident_id = payments.resident_id
            WHERE residents.resident_id = ?
        `, [residentId]) 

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

    const [result] = await conn.query(`
      INSERT INTO requests (resident_id, unit_id, requested_date, status_id, urgency, notes)
      VALUES (?, ?, NOW(), ?, ?, ?)
    `, [
      residentRequestData.resident_id,
      residentRequestData.unit_id,
      1,
      requestData.urgency,
      requestData.notes
    ]);

    await conn.commit();
    return await getRequestById(result.insertId);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};


const getPaymentHistoryByResidentId = async (residentId) => {

  try {
    const [rows] = await pool.query(`
      SELECT 
        b.bill_id,
        b.bill_type,
        b.total_amount,
        p.payment_date,
        p.amount_paid,
        (
          b.total_amount - (
            SELECT SUM(bp2.amount_applied)
            FROM bill_payments bp2
            WHERE bp2.bill_id = b.bill_id
          )
        ) AS outstanding
      FROM bills b
      JOIN bill_payments bp ON b.bill_id = bp.bill_id
      JOIN payments p ON bp.payment_id = p.payment_id
      WHERE b.resident_id = ?
      ORDER BY p.payment_date DESC; 

    
    `, [residentId]
    );

    return rows;
  } catch (err) {

    console.error("Error fetching pay history: ", err);
    throw err;
  }
  

  
}

const getResidentBalance = async (residentId) => {

  try {

    const [result] = await pool.query(`
      SELECT 
          COALESCE(SUM(b.total_amount - IFNULL(paid.total_paid, 0)), 0) AS current_balance
      FROM bills b
      LEFT JOIN (
          SELECT bill_id, SUM(amount_applied) AS total_paid
          FROM bill_payments
          GROUP BY bill_id
      ) AS paid ON b.bill_id = paid.bill_id
      WHERE b.resident_id = ?
        AND (b.total_amount - IFNULL(paid.total_paid, 0)) > 0;
      `, [residentId])

      return result;
  } catch (err) {
    console.error("Error fetching resident balance: ", err);
    throw err;

  }
}


const getMonthlyBills = async (residentId) => {
  try {
    const [result] = await pool.query(`
      SELECT 
        bill_id,
        bill_type,
        total_amount,
        status,
        DATE_FORMAT(date_issued, '%Y-%m-%d') AS date_issued
      FROM bills
      WHERE resident_id = ?
        AND MONTH(date_issued) = MONTH(CURDATE())
        AND YEAR(date_issued) = YEAR(CURDATE())
      ORDER BY date_issued DESC;
      `, [residentId]);
    return result;
  } catch (err) {
    console.error("Error fetching monthly bills: ", err);
    throw err;
  }

  
}

module.exports = {
    getResPayInfo,
    submitMaintenanceRequest,
    getPaymentHistoryByResidentId,
    getResidentBalance,
    getMonthlyBills
}



const main = async () => {

  try {

    await getResPayInfo(10);

  } catch (err) {

    console.error(err)
  }
 



}

main()
