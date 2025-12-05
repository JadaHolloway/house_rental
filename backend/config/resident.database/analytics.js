const pool = require('../database');

const avgTimeToPay = async () => {
  const conn = await pool.getConnection();

  try {
    const [rows] = await conn.query(`
      SELECT 
        AVG(DATEDIFF(p.payment_date, b.date_issued)) AS avg_days_to_pay
      FROM bills b
      JOIN bill_payments bp ON b.bill_id = bp.bill_id
      JOIN payments p ON bp.payment_id = p.payment_id;
    `);

    console.log("avgTimeToPay:", rows[0]);
    return rows[0]; 
  } catch (err) {
    console.error("Error getting average time to pay: ", err);
    throw err;
  } finally {
    conn.release();
  }
};

const getBillAnalytics = async (billType) => {
  const connection = await pool.getConnection();

  try {
    const [rows] = await connection.query(`
      SELECT
        MAX(total_amount) AS max_bill,
        MIN(total_amount) AS min_bill
      FROM bills
      WHERE bill_type = ?
    `, [billType]);

    console.log("getBillAnalytics:", billType, rows[0]);
    return rows[0];

  } catch (err) {
    console.error(`Error getting analytics for bill type ${billType}:`, err);
    throw err;
  } finally {
    connection.release();
  }
};

const getResPayInfo = async (residentId) => {
  const conn = await pool.getConnection();

  try {
    const [rows] = await conn.query(
      `
      SELECT 
        u.name,
        r.resident_id,
        r.unit_id,
        COALESCE(MAX(bsv.total_amount - bsv.total_paid), 0) AS amount
      FROM residents r
      JOIN users u 
        ON r.user_id = u.user_id
      LEFT JOIN bill_status_view bsv
        ON r.unit_id = bsv.unit_id
       AND bsv.bill_type = 'rent'
      WHERE r.resident_id = ?
      GROUP BY u.name, r.resident_id, r.unit_id;
      `,
      [residentId]
    );

    console.log("getResPayInfo rows for", residentId, rows);
    return rows;
  } catch (err) {
    console.error("Error in getResPayInfo:", err);
    throw err;
  } finally {
    conn.release();
  }
};

module.exports = {
  avgTimeToPay,
  getResPayInfo,
  getBillAnalytics,
};
