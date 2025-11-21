const pool = require("../database");

const getMonthlyProfit = async (year, month) => {
  const conn = await pool.getConnection();

  try {
    // Normalize year/month to a YYYY-MM-01 string
    const m = String(month).padStart(2, "0");
    const startOfMonth = `${year}-${m}-01`;

    // Compute start of next month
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
    const profit = total_revenue - total_expenses;

    console.log({
      year,
      month,
      total_revenue,
      total_expenses,
      profit,
    });

    return { year, month, total_revenue, total_expenses, profit };
  } catch (err) {
    console.error("Error calculating monthly profit:", err);
    throw err;
  } finally {
    conn.release();
  }
};


const main = async () => {
    try {
        const now = new Date();
        let year = now.getFullYear();
        let month = now.getMonth();
        console.log
        await getMonthlyProfit(year, month)

    } catch (e) {
        console.error(e)
    }
}

main()
module.exports = { getMonthlyProfit };
