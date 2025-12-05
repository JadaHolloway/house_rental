const pool = require("../database");


const getQuarterlyOccupancyAnalytics = async (year) => {
  const conn = await pool.getConnection();

  try {
    const [rows] = await conn.query(
      `
      WITH quarters AS (
          SELECT 1 AS q,
                 CONCAT(?, '-01-01') AS start_date,
                 CONCAT(?, '-03-31') AS end_date
          UNION ALL
          SELECT 2,
                 CONCAT(?, '-04-01'),
                 CONCAT(?, '-06-30')
          UNION ALL
          SELECT 3,
                 CONCAT(?, '-07-01'),
                 CONCAT(?, '-09-30')
          UNION ALL
          SELECT 4,
                 CONCAT(?, '-10-01'),
                 CONCAT(?, '-12-31')
      ),
      occupancy AS (
          SELECT 
              q.q AS quarter,
              COUNT(DISTINCT r.unit_id) AS occupied_units
          FROM quarters q
          LEFT JOIN residents r
              ON r.move_in_date <= q.end_date
             AND (r.move_out_date IS NULL OR r.move_out_date >= q.start_date)
          GROUP BY q.q
      )
      SELECT 
          (SELECT MAX(occupied_units) FROM occupancy) AS max_occupancy,
          (SELECT MIN(occupied_units) FROM occupancy) AS min_occupancy,
          quarter,
          occupied_units
      FROM occupancy;
      `,
      [year, year, year, year, year, year, year, year]
    );

    if (!rows || rows.length === 0) {
      return {
        max_occupancy: 0,
        min_occupancy: 0,
        perQuarter: [],
      };
    }

    const perQuarter = rows.map((r) => ({
      quarter: r.quarter,
      occupied_units: r.occupied_units,
    }));

    const max_occupancy = rows[0].max_occupancy;
    const min_occupancy = rows[0].min_occupancy;

    return {
      max_occupancy,
      min_occupancy,
      perQuarter,
    };
  } catch (err) {
    console.error("Error fetching quarterly occupancy analytics:", err);
    throw err;
  } finally {
    conn.release();
  }
};


const getMonthlyProfit = async (year, month) => {
  const conn = await pool.getConnection();

  try {
    const m = String(month).padStart(2, "0");
    const startOfMonth = `${year}-${m}-01`;

    let nextYear = year;
    let nextMonth = month + 1;
    if (nextMonth === 13) {
      nextMonth = 1;
      nextYear = year + 1;
    }
    const nextM = String(nextMonth).padStart(2, "0");
    const startOfNextMonth = `${nextYear}-${nextM}-01`;

    const [rows] = await conn.query(
      `
      SELECT
        COALESCE((
          SELECT SUM(p.amount_paid)
          FROM payments p
          WHERE p.payment_date >= ? AND p.payment_date < ?
        ), 0) AS total_revenue,
        COALESCE((
          SELECT SUM(e.amount)
          FROM property_expenses e
          WHERE e.expense_date >= ? AND e.expense_date < ?
        ), 0) AS total_expenses;
      `,
      [startOfMonth, startOfNextMonth, startOfMonth, startOfNextMonth]
    );

    const { total_revenue, total_expenses } = rows[0];
    const profit = Number(total_revenue) - Number(total_expenses);

    return {
      year,
      month,
      total_revenue: Number(total_revenue),
      total_expenses: Number(total_expenses),
      profit,
    };
  } catch (err) {
    console.error("Error calculating monthly profit:", err);
    throw err;
  } finally {
    conn.release();
  }
};


const getAverageDailyMessages = async () => {
  const conn = await pool.getConnection();

  try {
    const [rows] = await conn.query(
      `
      SELECT
        COALESCE(SUM(d.daily_count), 0)   AS total_messages,
        COALESCE(COUNT(*), 0)            AS days_span,
        COALESCE(AVG(d.daily_count), 0)  AS average_per_day
      FROM (
        SELECT
          DATE(sent_at) AS day,
          COUNT(*)      AS daily_count
        FROM messages
        GROUP BY DATE(sent_at)
      ) AS d;
      `
    );

    const { total_messages, days_span, average_per_day } = rows[0] || {
      total_messages: 0,
      days_span: 0,
      average_per_day: 0,
    };

    return {
      total_messages: Number(total_messages) || 0,
      days_span: Number(days_span) || 0,
      average_per_day: Number(average_per_day) || 0,
    };
  } catch (err) {
    console.error("Error calculating average daily messages:", err);
    throw err;
  } finally {
    conn.release();
  }
};

module.exports = {
  getQuarterlyOccupancyAnalytics,
  getMonthlyProfit,
  getAverageDailyMessages,
};
