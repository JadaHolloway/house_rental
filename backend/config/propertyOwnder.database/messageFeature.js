const pool = require("../database")


const getMessage = async (messageId) => {
    const connection = await pool.getConnection()

    try {
        const [getMessageRes] =  await connection.query(`
            SELECT * 
            FROM messages m
            WHERE m.message_id = ?
        `, [messageId])
        
        console.log(getMessageRes)
        return getMessageRes
    } catch (err) {
        console.error("Error retrieving message", err)
    }
}
const sendMessage = async () => {


    const connection = await pool.getConnection()

    try {

        await connection.beginTransaction()

        const userId = 15
        const pmId = 1

        const [insertMessageRes] = await connection.query(`
            
            INSERT INTO messages (sender_user_id, recipient_user_id, message_content, urgency, status)
            VALUES
                (?, ?, 'Test message from backend', 'high', 'sent')
        `, [userId, pmId])


        console.log(insertMessageRes)
        
        await connection.commit()

        return getMessage(insertMessageRes.insertId)

    } catch (err) {
        console.error("Error posting message: ", err)

        try {
            await connection.rollback()
        } catch (rollBackErr) {
            console.error(rollBackErr)
        }
    } finally {
        await connection.release()
    }
}

const getAvgMessagesReadPerDay = async (pmId) => {
    const conn = await pool.getConnection();

    try {

        const [rows] = await conn.query(`
            SELECT 
                AVG(messages_read_per_day) AS avg_messages_read_per_day
            FROM (
                SELECT 
                    DATE(read_at) AS day,
                    COUNT(*) AS messages_read_per_day
                FROM messages
                WHERE recipient_user_id = ?
                  AND read_at IS NOT NULL
                GROUP BY DATE(read_at)
            ) AS daily_counts;
        `, [pmId]);

        console.log(rows[0]);
        return rows[0];

    } catch (err) {
        console.error("Error calculating average read messages per day:", err);
    } finally {
        conn.release();
    }
};



const getUsersMessages = async (userId) => {

    const connection = await pool.getConnection()
    try {

        const [getUserMessagesRes] = await connection.query(`
            SELECT *
            FROM messages m
            ORDER BY sent_at DESC
        `, [userId])

        return getUserMessagesRes

    } catch (err) {

        console.error("Error retrieving users messages: ", err)
    }
}

const getUnreadMessageCount = async (userId) => {

    const connection = await pool.getConnection()

    try {

        const [messageCountRes] = await connection.query(`
            SELECT COUNT(*) as unread_messages
            FROM messages m
            WHERE m.sender_user_id = ? AND
                m.read_at IS NULL
        `, [userId])

        console.log(messageCountRes)
    } catch (err) {
        console.error("Error getting unread message count: ", err)
    }
}

const updateMessageReadStatus = async (messageId) => {

    const connection = await pool.getConnection()

    try {
        await connection.beginTransaction()

        const [updateMessageResult] = await connection.query(`
            UPDATE messages
            SET read_at = NOW()
            WHERE messages.message_id = ?
        `, [messageId])

        await connection.commit()
        console.log(updateMessageResult)
    } catch (err) {
        console.error("Error updating message read status: ", err)
    } finally {
        connection.release()
    }

}


const main = async () => {

    try {
        //await sendMessage()
        //wait getUnreadMessageCount(1)
        await updateMessageReadStatus(11)
    } catch (err) {

        console.error("Error in send message file: ", err)
    }
}


main()