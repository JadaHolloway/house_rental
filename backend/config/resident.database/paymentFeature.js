const pool = require('../database')

const postPayment = async (residentId, billId) => {

    const connection = await pool.getConnection()

    try {

        await connection.beginTransaction();
        const amountPaid = 500.00;           // partial payment amount
        const amountApplied = amountPaid;    // all of this payment goes to THIS bill
        const paymentMethod = "online_portal";
        const note = "Partial rent payment (test)";
        

        const [insertPaymentRes] = await connection.query(`
        INSERT INTO payments (
            resident_id,
            amount_paid,
            payment_date,
            payment_method,
            note
        )
        VALUES (?, ?, NOW(), ?, ?)
            
        `, [residentId, amountPaid, paymentMethod, note])

        const paymentId = insertPaymentRes.insertId;

        const [insertBillPaymentRes] = await connection.query(`

            INSERT INTO bill_payments (bill_id, payment_id, amount_applied)
            VALUES (?, ?, ?)
            
        `, [billId, paymentId, amountApplied])

        await connection.commit()

        console.log("Inserted payment ", paymentId, " for bill ", billId)
        return {paymentId, amountPaid, billId}

        
    } catch (err) {
        console.error("Error making payment: ", err)

        try { 

            await connection.rollback();
        } catch (rollbackErr) {
            console.error("Rollback errir for payment posting: ", rollbackErr)
        }
    } finally {

        connection.release()
    }
}


const main = async () => {


    try {
        //await postPayment(2, 23)
         
    } catch (err) {
        console.error("Error testing paymentFeature: ", err)
    }
}

main();