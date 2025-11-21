const pool = require("../database");

// CLOCK IN
const clockIn = async (workerId, notes = null) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Make sure worker doesn't already have an open time entry
    const [openRows] = await conn.query(
      `
      SELECT time_entry_id
      FROM worker_time_entries
      WHERE worker_id = ?
        AND clock_out IS NULL
      LIMIT 1
      `,
      [workerId]
    );

    if (openRows.length > 0) {
      throw new Error("Worker already has an open time entry (already clocked in).");
    }

    const [insertRes] = await conn.query(
      `
      INSERT INTO worker_time_entries (
        worker_id,
        clock_in,
        notes
      )
      VALUES (?, NOW(), ?)
      `,
      [workerId, notes]
    );

    await conn.commit();
    console.log("Clocked in:", insertRes);
    return insertRes.insertId;

  } catch (err) {
    console.error("Error during clock in:", err);
    try { await conn.rollback(); } catch {}
    throw err;
  } finally {
    conn.release();
  }
};

// CLOCK OUT
const clockOut = async (workerId, breakMinutes = 0) => {
  const conn = await pool.getConnection();

  try {
    await conn.beginTransaction();

    // Find the open time entry for this worker
    const [openRows] = await conn.query(
      `
      SELECT time_entry_id
      FROM worker_time_entries
      WHERE worker_id = ?
        AND clock_out IS NULL
      ORDER BY clock_in ASC
      LIMIT 1
      `,
      [workerId]
    );

    if (openRows.length === 0) {
      throw new Error("No open time entry found for this worker (not clocked in).");
    }

    const timeEntryId = openRows[0].time_entry_id;

    const [updateRes] = await conn.query(
      `
      UPDATE worker_time_entries
      SET clock_out = NOW(),
          break_minutes = ?
      WHERE time_entry_id = ?
      `,
      [breakMinutes, timeEntryId]
    );

    await conn.commit();
    console.log("Clocked out:", updateRes);
    return { timeEntryId, ...updateRes };

  } catch (err) {
    console.error("Error during clock out:", err);
    try { await conn.rollback(); } catch {}
    throw err;
  } finally {
    conn.release();
  }
};


const getTimesheetForWorker = async (workerId, startDate, endDate) => {
  const conn = await pool.getConnection();

  try {
    // Expect startDate / endDate as 'YYYY-MM-DD'
    // We’ll treat it as:  startDate <= clock_in < endDate
    const [rows] = await conn.query(
      `
      SELECT 
        time_entry_id,
        worker_id,
        clock_in,
        clock_out,
        break_minutes,
        notes,
        TIMESTAMPDIFF(MINUTE, clock_in, clock_out) AS minutes_raw,
        GREATEST(
          TIMESTAMPDIFF(MINUTE, clock_in, clock_out) - break_minutes,
          0
        ) AS minutes_worked
      FROM worker_time_entries
      WHERE worker_id = ?
        AND clock_in >= ?
        AND clock_in < ?
        AND clock_out IS NOT NULL
      ORDER BY clock_in ASC
      `,
      [workerId, startDate, endDate]
    );

    // Map into a cleaner shape and compute hours
    const entries = rows.map((r) => {
      const hoursWorked = r.minutes_worked / 60;
      return {
        time_entry_id: r.time_entry_id,
        worker_id: r.worker_id,
        clock_in: r.clock_in,
        clock_out: r.clock_out,
        break_minutes: r.break_minutes,
        notes: r.notes,
        minutes_worked: r.minutes_worked,
        hours_worked: hoursWorked,
      };
    });

    const totalMinutes = entries.reduce(
      (sum, e) => sum + e.minutes_worked,
      0
    );
    const totalHours = totalMinutes / 60;

    const summary = {
      workerId,
      startDate,
      endDate,
      totalMinutes,
      totalHours,
      entries,
    };

    console.log("Timesheet summary:", summary);
    return summary;
  } catch (err) {
    console.error("Error fetching timesheet for worker:", err);
    throw err;
  } finally {
    conn.release();
  }
};



module.exports = {
  clockIn,
  clockOut,
};


const main = async () => {
  try {
    const workerId = 3;

    // Example: week of 2025-10-06 (Mon) through 2025-10-12 (Sun)
    // We use endDate as "next day" to make it < endDate
    const startDate = "2025-10-06";
    const endDate = "2025-10-13";

    const timesheet = await getTimesheetForWorker(workerId, startDate, endDate);
    console.log(JSON.stringify(timesheet, null, 2));
  } catch (err) {
    console.error(err);
  }
};


main();