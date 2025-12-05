const pool = require("../database");

const getAllUnits = async () => {
  try {
    const [rows] = await pool.query(`
      SELECT
        u.unit_id,
        u.amount,
        u.beds,
        u.baths,
        u.size_sqft,
        s.status_value AS unit_status,
        COUNT(r.resident_id) AS current_occupancy
      FROM units u
      LEFT JOIN residents r
        ON r.unit_id = u.unit_id
        AND (r.move_out_date IS NULL OR r.move_out_date > NOW())
      LEFT JOIN statuses s
        ON u.status_id = s.status_id
      GROUP BY
        u.unit_id, u.amount, u.beds, u.baths, u.size_sqft, s.status_value
    `);
    console.log("getAllUnits:", rows);
    return rows;
  } catch (err) {
    console.error("Error in getAllUnits:", err);
    throw err;
  }
};

const getFullyOccupiedUnits = async () => {
  try {
    const [rows] = await pool.query(`
      SELECT
        u.unit_id,
        u.amount,
        u.beds,
        u.baths,
        u.size_sqft,
        COUNT(r.resident_id) AS current_occupancy
      FROM units u
      LEFT JOIN residents r
        ON r.unit_id = u.unit_id
        AND (r.move_out_date IS NULL OR r.move_out_date > NOW())
      GROUP BY
        u.unit_id, u.amount, u.beds, u.baths, u.size_sqft
      HAVING current_occupancy >= u.beds;
    `);
    console.log("getFullyOccupiedUnits:", rows);
    return rows;
  } catch (err) {
    console.error("Error in getFullyOccupiedUnits:", err);
    throw err;
  }
};

const getUnitsWithAvailability = async () => {
  try {
    const [rows] = await pool.query(`
      SELECT
        u.unit_id,
        u.amount,
        u.beds,
        u.baths,
        u.size_sqft,
        COUNT(r.resident_id) AS current_occupancy,
        (u.beds - COUNT(r.resident_id)) AS available_spaces
      FROM units u
      LEFT JOIN residents r
        ON r.unit_id = u.unit_id
        AND (r.move_out_date IS NULL OR r.move_out_date > NOW())
      GROUP BY
        u.unit_id, u.amount, u.beds, u.baths, u.size_sqft
      HAVING current_occupancy < u.beds;
    `);
    console.log("getUnitsWithAvailability:", rows);
    return rows;
  } catch (err) {
    console.error("Error in getUnitsWithAvailability:", err);
    throw err;
  }
};

const getUnitsByBeds = async (beds) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT *
      FROM units
      WHERE beds = ?
      `,
      [beds]
    );
    console.log(`getUnitsByBeds(${beds}):`, rows);
    return rows;
  } catch (err) {
    console.error("Error in getUnitsByBeds:", err);
    throw err;
  }
};



const getResidentsForUnit = async (unitId) => {
  try {
    const [rows] = await pool.query(
      `
      SELECT
        r.resident_id,
        r.unit_id,
        r.lease,
        r.is_insured,
        r.move_in_date,
        r.move_out_date,
        u.user_id,
        u.name,
        u.email,
        u.phone_number
      FROM residents r
      JOIN users u
        ON u.user_id = r.user_id
      WHERE r.unit_id = ?
        AND (r.move_out_date IS NULL OR r.move_out_date > CURDATE())
      ORDER BY r.move_in_date ASC, r.resident_id ASC
      `,
      [unitId]
    );

    console.log(`getResidentsForUnit(${unitId}):`, rows);
    return rows;
  } catch (err) {
    console.error("Error in getResidentsForUnit:", err);
    throw err;
  }
};

module.exports = {
  getAllUnits,
  getFullyOccupiedUnits,
  getUnitsWithAvailability,
  getUnitsByBeds,
  getResidentsForUnit
};


if (require.main === module) {
  const mode = process.argv[2] || "all";

  (async () => {
    try {
      let result;

      switch (mode) {
        case "all":
          result = await getAllUnits();
          break;

        case "full":
        case "fully":
        case "occupied":
          result = await getFullyOccupiedUnits();
          break;

        case "available":
          result = await getUnitsWithAvailability();
          break;

        case "beds": {
          const bedsArg = process.argv[3];
          const bedsInt = parseInt(bedsArg, 10);
          if (Number.isNaN(bedsInt) || bedsInt <= 0) {
            throw new Error(
              `Invalid beds value "${bedsArg}". Usage: node unitFeature.js beds 3`
            );
          }
          result = await getUnitsByBeds(bedsInt);
          break;
        }

        default:
          throw new Error(
            `Unknown mode "${mode}". Use one of: all | full | available | beds <n>`
          );
      }

      console.log(
        "\n=== RESULT ===\n",
        JSON.stringify(result, null, 2),
        "\n=============\n"
      );
    } catch (err) {
      console.error("Error running unitFeature CLI:", err);
    } finally {
      // close pool so the script can exit cleanly
      if (pool && typeof pool.end === "function") {
        await pool.end();
      }
    }
  })();
}