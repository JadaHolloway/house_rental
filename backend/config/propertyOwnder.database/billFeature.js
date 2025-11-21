const pool = require("../database")


const getBill = async (billId) => {

    const connection = await pool.connection()

    try {
        const [getBillResult] = connection.query(`
            SELECT * 
            FROM bills b
            WHERE b.bill_id = ?
        `, [billId])

    } catch (err) {
        console.error("Error getting bill")
    }
}

const postBill = async () => {

    const connection = await pool.getConnection();

    try {
        

        await connection.beginTransaction()

        const billType = 'rent'
        const dueDate = '2025-11-30'
        const [insertResult] = await connection.query(`

            INSERT INTO bills (unit_id, bill_type, total_amount, due_date, date_issued)
            SELECT 
                u.unit_id,
                ? AS bill_type,
                u.amount AS total_amount,
                ? AS due_date,
                CURDATE() AS date_issued 
            FROM units u 
        `, [billType, dueDate])

        console.log(insertResult)

        await connection.commit()
    } catch (err) {
        
        console.error("Error creating new bill: ", err);

        try {
            await connection.rollback()
        } catch (rollBackErr) {
            console.error("Error rolling back transaction", rollBackErr)
        }
    } finally {
        connection.release()
    }
}



const main = async () => {

    try {
        await postBill();

    } catch (err) {
        console.error(err)
    }

}


main();