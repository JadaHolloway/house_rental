const pool = require("../database");

const getMaintenanceWorkers = async () => {
  try {
    const [rows] = await pool.query(
      `
      SELECT *
      FROM maintenance_workers mw
      INNER JOIN users u
        ON mw.user_id = u.user_id
      `
    );
    console.log("getMaintenanceWorkers:", rows);
    return rows;
  } catch (err) {
    console.error("Error in getMaintenanceWorkers:", err);
    throw err;
  }
};

const getMaintenanceWorker = async (workerId) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(
      `
      SELECT *
      FROM maintenance_workers mw
      INNER JOIN users u
        ON mw.user_id = u.user_id
      WHERE mw.worker_id = ?
      `,
      [workerId]
    );
    console.log("getMaintenanceWorker:", rows);
    return rows;
  } catch (err) {
    console.error("Error in getMaintenanceWorker:", err);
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


const newMaintenanceWorker = async (userData, workerData) => {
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
        status_id,
        role_id
      )
      VALUES (?, ?, ?, ?, ?, NOW(), ?, ?)
      `,
      [
        userData.name,
        userData.phone_number,
        userData.email,
        userData.password_hash,
        userData.username,
        userData.status_id,
        userData.role_id,  
      ]
    );

    const userId = userResult.insertId;

    const [workerResult] = await conn.query(
      `
      INSERT INTO maintenance_workers (
        user_id,
        title,
        employment_type,
        on_call,
        hourly_rate,
        start_date,
        end_date,
        status_id
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `,
      [
        userId,
        workerData.title,
        workerData.employment_type, 
        workerData.on_call ?? 0,
        workerData.hourly_rate,
        workerData.start_date,
        workerData.end_date,
        workerData.status_id,
      ]
    );

    await conn.commit();

    const workerId = workerResult.insertId;
    const workerRows = await getMaintenanceWorker(workerId);
    return workerRows[0];
  } catch (err) {
    await conn.rollback();
    console.error("Error in newMaintenanceWorker:", err);
    throw err;
  } finally {
    conn.release();
  }
};

module.exports = {
  getMaintenanceWorkers,
  getMaintenanceWorker,
  newMaintenanceWorker,
  deleteUser
};
