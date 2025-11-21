const pool = require("../database");

/**
 * Returns:
 *  - max_occupancy
 *  - min_occupancy
 *  - per_quarter breakdown
 */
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

        // rows contains BOTH:
        // - per-quarter occupancy
        // - the same max/min repeated on each row (easy to parse)
        // So extract it nicely:
        const perQuarter = rows.map(r => ({
            quarter: r.quarter,
            occupied_units: r.occupied_units
        }));

        const max_occupancy = rows[0].max_occupancy;
        const min_occupancy = rows[0].min_occupancy;

        return {
            max_occupancy,
            min_occupancy,
            perQuarter
        };

    } catch (err) {
        console.error("Error fetching quarterly occupancy analytics:", err);
        throw err;
    } finally {
        conn.release();
    }
};


const main = async () => {
    const analytics = await getQuarterlyOccupancyAnalytics(2025);
    console.log(analytics);
};

main();

module.exports = { getQuarterlyOccupancyAnalytics };

