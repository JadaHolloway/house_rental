// backend/config/auth.db.js
const pool = require("./database");


async function createResidentUser({
  username,
  passwordHash,
  email,
  name,
  phone_number,
}) {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [statusRows] = await connection.query(
      `
      SELECT status_id
      FROM statuses
      WHERE status_value = ?
      LIMIT 1
    `,
      ["active"]
    );

    if (!statusRows.length) {
      throw new Error(`Status "active" not found`);
    }

    const statusId = statusRows[0].status_id;

    const [userResult] = await connection.query(
      `
      INSERT INTO users
        (username, password_hash, email, name, phone_number, date_joined, role_id, status_id)
      VALUES (?, ?, ?, ?, ?, CURDATE(), ?, ?)
    `,
      [username, passwordHash, email, name, phone_number, 3, statusId] // role_id = 3 (Resident)
    );

    const userId = userResult.insertId;

    const [unitRows] = await connection.query(`
      SELECT u.unit_id
      FROM units u
      LEFT JOIN residents r ON u.unit_id = r.unit_id
      GROUP BY u.unit_id
      ORDER BY COUNT(r.resident_id) ASC, u.unit_id ASC
      LIMIT 1
    `);

    if (!unitRows.length) {
      throw new Error("No units available to assign to new resident");
    }

    const unitId = unitRows[0].unit_id;

    const year = new Date().getFullYear();
    const leaseId = `L-${year}-${String(userId).padStart(4, "0")}`;
    const isInsured = 0;

    const [residentResult] = await connection.query(
      `
      INSERT INTO residents (user_id, unit_id, lease, is_insured, move_in_date)
      VALUES (?, ?, ?, ?, CURDATE())
    `,
      [userId, unitId, leaseId, isInsured]
    );

    const residentId = residentResult.insertId;

    await connection.commit();

    return { userId, residentId, unitId };
  } catch (err) {
    console.error("Error in createResidentUser:", err);
    try {
      await connection.rollback();
    } catch (rbErr) {
      console.error("Error rolling back createResidentUser:", rbErr);
    }
    throw err;
  } finally {
    connection.release();
  }
}

async function findUserByUsername(username) {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `
      SELECT *
      FROM users
      WHERE username = ?
      LIMIT 1
    `,
      [username]
    );
    return rows[0] || null;
  } catch (err) {
    console.error("Error in findUserByUsername:", err);
    throw err;
  } finally {
    connection.release();
  }
}

async function findResidentIdByUserId(userId) {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `
      SELECT resident_id
      FROM residents
      WHERE user_id = ?
      LIMIT 1
    `,
      [userId]
    );
    return rows.length ? rows[0].resident_id : null;
  } catch (err) {
    console.error("Error in findResidentIdByUserId:", err);
    throw err;
  } finally {
    connection.release();
  }
}


async function main() {
  const TEST_USERNAME = "auth_db_test_user";

  console.log("=== AUTH DB TEST START ===");

  // 0) Delete any previous test user (cascade removes resident)
  {
    const connection = await pool.getConnection();
    try {
      console.log(
        `Cleaning up any existing user with username='${TEST_USERNAME}'...`
      );
      await connection.query(
        `DELETE FROM users WHERE username = ?`,
        [TEST_USERNAME]
      );
    } catch (err) {
      console.error("Error cleaning up test user:", err);
    } finally {
      connection.release();
    }
  }

  let passwordHash;
  {
    const connection = await pool.getConnection();
    try {
      const [hashRows] = await connection.query(
        `SELECT password_hash FROM users LIMIT 1`
      );
      if (hashRows.length) {
        passwordHash = hashRows[0].password_hash;
      } else {
        passwordHash =
          "$2b$10$abcdefghijklmnopqrstuvABCDEFGHijklmnopqrstuvABCDE";
      }
      console.log("Using password hash:", passwordHash);
    } catch (err) {
      console.error("Error getting sample password hash:", err);
      return;
    } finally {
      connection.release();
    }
  }

  try {
    console.log("Creating new resident user via createResidentUser...");
    const created = await createResidentUser({
      username: TEST_USERNAME,
      passwordHash,
      email: "auth_db_test_user@example.com",
      name: "Auth DB Test User",
      phone_number: "555-7777",
    });
    console.log("createResidentUser result:", created);

    const user = await findUserByUsername(TEST_USERNAME);
    console.log("findUserByUsername result:", user);

    // 4) Fetch residentId by userId
    const residentId = await findResidentIdByUserId(created.userId);
    console.log("findResidentIdByUserId result:", residentId);

    // 5) Optional: show joined row for extra confirmation
    {
      const connection = await pool.getConnection();
      try {
        const [joinRows] = await connection.query(
          `
          SELECT 
            u.user_id,
            u.username,
            u.role_id,
            r.resident_id,
            r.unit_id,
            r.lease,
            r.move_in_date
          FROM users u
          LEFT JOIN residents r ON u.user_id = r.user_id
          WHERE u.username = ?
        `,
          [TEST_USERNAME]
        );
        console.log("Joined user + resident row:", joinRows);
      } catch (err) {
        console.error("Error fetching joined row:", err);
      } finally {
        connection.release();
      }
    }

    console.log("=== AUTH DB TEST COMPLETE ===");
  } catch (err) {
    console.error("Error in AUTH DB TEST:", err);
  } finally {
    process.exit(0);
  }
}

if (require.main === module) {
  main();
}

module.exports = {
  createResidentUser,
  findUserByUsername,
  findResidentIdByUserId,
};
