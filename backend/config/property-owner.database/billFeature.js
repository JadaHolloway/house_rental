const pool = require("../database");

const getBill = async (billId) => {
  const connection = await pool.getConnection();

  try {
    const [rows] = await connection.query(
      `
      SELECT *
      FROM bills b
      WHERE b.bill_id = ?
      `,
      [billId]
    );

    console.log("getBill:", rows[0]);
    return rows[0] || null;
  } catch (err) {
    console.error("Error getting bill:", err);
    throw err;
  } finally {
    connection.release();
  }
};

const insertBill = async (billData) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [result] = await conn.execute(
      `
      INSERT INTO bills (
        unit_id,
        bill_type,
        total_amount,
        due_date,
        date_issued
      )
      VALUES (?, ?, ?, ?, CURDATE())
      `,
      [
        billData.unit_id,      
        billData.bill_type,   
        billData.total_amount,
        billData.due_date,    
      ]
    );

    await conn.commit();
    console.log("insertBill:", result);
    return { billId: result.insertId };
  } catch (err) {
    await conn.rollback();
    console.error("Error creating bill:", err);
    throw err;
  } finally {
    conn.release();
  }
};


const postBillForAllUnits = async (
  billType = "rent",
  dueDate = "2025-11-30"
) => {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [insertResult] = await connection.query(
      `
      INSERT INTO bills (
        unit_id,
        bill_type,
        total_amount,
        due_date,
        date_issued
      )
      SELECT 
        u.unit_id,
        ? AS bill_type,
        u.amount AS total_amount,
        ? AS due_date,
        CURDATE() AS date_issued 
      FROM units u
      `,
      [billType, dueDate]
    );

    console.log("postBillForAllUnits:", insertResult);

    await connection.commit();
    return insertResult.affectedRows; 
  } catch (err) {
    console.error("Error creating new bills for all units:", err);

    try {
      await connection.rollback();
    } catch (rollBackErr) {
      console.error("Error rolling back transaction", rollBackErr);
    }
    throw err;
  } finally {
    connection.release();
  }
};

module.exports = {
  getBill,
  insertBill,
  postBillForAllUnits,
};

if (require.main === module) {
  (async () => {
    try {
      const count = await postBillForAllUnits("rent", "2025-11-30");
      console.log(`Created ${count} rent bills for all units.`);
    } catch (err) {
      console.error("Error in billFeature main test:", err);
    } finally {
      try {
        await pool.end();
      } catch (e) {}
    }
  })();
}
