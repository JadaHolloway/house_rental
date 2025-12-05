const pool = require('../database');


const getPaymentHistoryByResidentId = async (residentId) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(
      `
      SELECT 
        b.bill_id,
        b.bill_type,
        b.total_amount,
        p.payment_date,
        p.amount_paid,
        (
          b.total_amount - IFNULL(paid.total_paid, 0)
        ) AS outstanding
      FROM residents r
      JOIN bills b
        ON r.unit_id = b.unit_id
      LEFT JOIN (
        SELECT bill_id, SUM(amount_applied) AS total_paid
        FROM bill_payments
        GROUP BY bill_id
      ) AS paid
        ON b.bill_id = paid.bill_id
      LEFT JOIN bill_payments bp
        ON b.bill_id = bp.bill_id
      LEFT JOIN payments p
        ON bp.payment_id = p.payment_id
      WHERE r.resident_id = ?
      ORDER BY p.payment_date DESC;
      `,
      [residentId]
    );

    return rows;
  } catch (err) {
    console.error('Error fetching pay history: ', err);
    throw err;
  } finally {
    conn.release();
  }
};


const getResidentBalance = async (residentId) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(
      `
      SELECT 
        COALESCE(
          SUM(b.total_amount - IFNULL(paid.total_paid, 0)),
          0
        ) AS current_balance
      FROM residents r
      JOIN bills b
        ON r.unit_id = b.unit_id
      LEFT JOIN (
        SELECT bill_id, SUM(amount_applied) AS total_paid
        FROM bill_payments
        GROUP BY bill_id
      ) AS paid
        ON b.bill_id = paid.bill_id
      WHERE r.resident_id = ?
        AND (b.total_amount - IFNULL(paid.total_paid, 0)) > 0;
      `,
      [residentId]
    );

    return rows;
  } catch (err) {
    console.error('Error fetching resident balance: ', err);
    throw err;
  } finally {
    conn.release();
  }
};


const getMonthlyBills = async (residentId) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(
      `
      SELECT 
        b.bill_id,
        b.bill_type,
        b.total_amount,
        (b.total_amount - IFNULL(paid.total_paid, 0)) AS amount_remaining,
        bsv.status,
        DATE_FORMAT(b.date_issued, '%Y-%m-%d') AS date_issued
      FROM residents r
      JOIN bills b
        ON r.unit_id = b.unit_id
      LEFT JOIN bill_status_view bsv
        ON b.bill_id = bsv.bill_id
      LEFT JOIN (
        SELECT bill_id, SUM(amount_applied) AS total_paid
        FROM bill_payments
        GROUP BY bill_id
      ) AS paid
        ON b.bill_id = paid.bill_id
      WHERE r.resident_id = ?
        AND MONTH(b.date_issued) = MONTH(CURDATE())
        AND YEAR(b.date_issued) = YEAR(CURDATE())
      ORDER BY b.date_issued DESC;
      `,
      [residentId]
    );

    return rows;
  } catch (err) {
    console.error('Error fetching monthly bills: ', err);
    throw err;
  } finally {
    conn.release();
  }
};


const processPayment = async (paymentData) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [bills] = await conn.execute(
      `
      SELECT bill_id, unit_id, total_amount
      FROM bills
      WHERE bill_id = ?
      `,
      [paymentData.bill_id]
    );

    if (!bills.length) {
      throw new Error('Bill not found');
    }

    const bill = bills[0];

    const [resRows] = await conn.execute(
      `
      SELECT 1
      FROM residents
      WHERE resident_id = ? AND unit_id = ?
      `,
      [paymentData.resident_id, bill.unit_id]
    );

    if (!resRows.length) {
      throw new Error('Bill does not belong to this resident');
    }

    const [paidSoFar] = await conn.execute(
      `
      SELECT COALESCE(SUM(amount_applied), 0) AS total_paid
      FROM bill_payments
      WHERE bill_id = ?
      `,
      [paymentData.bill_id]
    );

    const totalPaid = Number(paidSoFar[0].total_paid);
    const amountRemainingBefore = Number(bill.total_amount) - totalPaid;

    if (paymentData.amount_paid > amountRemainingBefore) {
      throw new Error(
        `Payment amount ($${paymentData.amount_paid}) exceeds remaining balance ($${amountRemainingBefore.toFixed(
          2
        )})`
      );
    }

    const [paymentResult] = await conn.execute(
      `
      INSERT INTO payments (resident_id, amount_paid, payment_date, payment_method, note)
      VALUES (?, ?, CURDATE(), ?, ?)
      `,
      [
        paymentData.resident_id,
        paymentData.amount_paid,
        paymentData.payment_method || 'card',
        paymentData.note || null,
      ]
    );

    const paymentId = paymentResult.insertId;

    await conn.execute(
      `
      INSERT INTO bill_payments (bill_id, payment_id, amount_applied)
      VALUES (?, ?, ?)
      `,
      [paymentData.bill_id, paymentId, paymentData.amount_paid]
    );

    const newTotalPaid = totalPaid + paymentData.amount_paid;
    const newAmountRemaining = Number(bill.total_amount) - newTotalPaid;

    let newStatus;
    if (newAmountRemaining === 0) newStatus = 'paid';
    else if (newTotalPaid > 0) newStatus = 'partial';
    else newStatus = 'unpaid';

    
    await conn.commit();

    return {
      payment_id: paymentId,
      bill_status: newStatus,
      amount_remaining: newAmountRemaining,
    };
  } catch (err) {
    await conn.rollback();
    console.error('Error processing payment:', err);
    throw err;
  } finally {
    conn.release();
  }
};

module.exports = {
  getPaymentHistoryByResidentId,
  getResidentBalance,
  getMonthlyBills,
  processPayment,
};
