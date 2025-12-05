const pool = require('../database');

const getResidents = async () => {
  try {
    const [result] = await pool.query(`
      SELECT *
      FROM residents
      INNER JOIN users
        ON residents.user_id = users.user_id
    `);
    console.log("getResidents:", result);
    return result;
  } catch (err) {
    console.error("Error in getResidents:", err);
    throw err;
  }
};

const getResident = async (id) => {
  const conn = await pool.getConnection();
  try {
    const [result] = await conn.query(
      `
      SELECT *
      FROM residents
      INNER JOIN users
        ON residents.user_id = users.user_id
      WHERE residents.resident_id = ?
      `,
      [id]
    );
    console.log("getResident:", result);
    return result;
  } catch (err) {
    console.error("Error in getResident:", err);
    throw err;
  } finally {
    conn.release();
  }
};

const newResident = async (userData, residentData) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [userResult] = await conn.query(
      `
      INSERT INTO users (
        name,
        phone_number,
        email,
        password_hash,
        username,
        date_joined,
        status_id
      )
      VALUES (?, ?, ?, ?, ?, NOW(), ?)
      `,
      [
        userData.name,
        userData.phone_number,
        userData.email,
        userData.password_hash,
        userData.username,
        userData.status_id,
      ]
    );

    const userId = userResult.insertId;

    const [residentResult] = await conn.query(
      `
      INSERT INTO residents (
        user_id,
        unit_id,
        lease,
        is_insured,
        move_in_date,
        move_out_date
      )
      VALUES (?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        null, 
        residentData.lease,
        residentData.is_insured,
        residentData.move_in_date,
        residentData.move_out_date,
      ]
    );

    await conn.commit();

    const residentId = residentResult.insertId;
    return await getResident(residentId);
  } catch (err) {
    await conn.rollback();
    console.error("Error in newResident:", err);
    throw err;
  } finally {
    conn.release();
  }
};

const deleteUser = async (id) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    const [userResult] = await conn.query(
      `
      DELETE FROM users
      WHERE user_id = ?
      `,
      [id]
    );

    if (userResult.affectedRows === 0) {
      throw new Error('User not found');
    }

    await conn.commit();
    console.log("deleteUser:", userResult);
  } catch (err) {
    await conn.rollback();
    console.error("Error in deleteUser:", err);
    throw err;
  } finally {
    conn.release();
  }
};

module.exports = {
  getResidents,
  getResident,   
  newResident,
  deleteUser,
};
