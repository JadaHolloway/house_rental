const pool = require("../database");

const getPropertyManagers = async () => {
  try {
    const [rows] = await pool.query(
      `
      SELECT *
      FROM property_managers pm
      INNER JOIN users u
        ON pm.user_id = u.user_id
      `
    );
    console.log("getPropertyManagers:", rows);
    return rows;
  } catch (err) {
    console.error("Error in getPropertyManagers:", err);
    throw err;
  }
};

const getPropertyManager = async (pmId) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(
      `
      SELECT *
      FROM property_managers pm
      INNER JOIN users u
        ON pm.user_id = u.user_id
      WHERE pm.pm_id = ?
      `,
      [pmId]
    );
    console.log("getPropertyManager:", rows);
    return rows;
  } catch (err) {
    console.error("Error in getPropertyManager:", err);
    throw err;
  } finally {
    conn.release();
  }
};


const newPropertyManager = async (userData) => {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const statusId = userData.status_id ?? 1;
    const roleId = userData.role_id ?? 1;  // default role_id=1 for PM

    const [userResult] = await conn.query(
      `
      INSERT INTO users (
        name,
        phone_number,
        email,
        password_hash,
        username,
        date_joined,
        status_id,
        role_id
      )
      VALUES (?, ?, ?, ?, ?, NOW(), ?, ?)
      `,
      [
        userData.name,
        userData.phone_number,
        userData.email,
        userData.password_hash, // now this is a bcrypt hash
        userData.username,
        statusId,
        roleId,
      ]
    );

    const userId = userResult.insertId;

    const [pmResult] = await conn.query(
      `
      INSERT INTO property_managers (
        user_id,
        is_on_call,
        notes,
        status_id
      )
      VALUES (?, 1, NULL, ?)
      `,
      [userId, statusId]
    );

    await conn.commit();

    const pmId = pmResult.insertId;
    const rows = await getPropertyManager(pmId);
    return rows[0];
  } catch (err) {
    await conn.rollback();
    console.error("Error in newPropertyManager:", err);
    throw err;
  } finally {
    conn.release();
  }
};

module.exports = {
  getPropertyManagers,
  getPropertyManager,
  newPropertyManager,
};
