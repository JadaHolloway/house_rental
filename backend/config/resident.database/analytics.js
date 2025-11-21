const pool = require('../database')

const avgTimeToPay = async (roomateCount) => {

    const conn = await pool.getConnection()

    try {

        const [avgUnitCostRes] = await conn.query(`
            SELECT 
                AVG(DATEDIFF(p.payment_date, b.date_issued)) AS avg_days_to_pay
            FROM bills b
            JOIN bill_payments bp ON b.bill_id = bp.bill_id
            JOIN payments p ON bp.payment_id = p.payment_id;

        `)


    } catch (err){
        console.error("Error getting average unit cost: ", err);
    } finally {
        conn.release()
    }
}

const getBillAnalytics = async (billType) => {
    const connection = await pool.getConnection();

    try {
        const [rows] = await connection.query(`
            SELECT
                MAX(total_amount) AS max_bill,
                MIN(total_amount) AS min_bill
            FROM bills
            WHERE bill_type = ?
        `, [billType]);

        console.log(rows[0]);
        return rows[0];

    } catch (err) {
        console.error(`Error getting analytics for bill type ${billType}:`, err);
    } finally {
        connection.release();
    }
};
