const pool = require("../database");

const getMessage = async (messageId) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `
      SELECT *
      FROM messages m
      WHERE m.message_id = ?
      `,
      [messageId]
    );
    return rows[0] || null;
  } catch (err) {
    console.error("Error retrieving message", err);
    throw err;
  } finally {
    connection.release();
  }
};

const sendMessage = async ({ senderUserId, recipientUserId, content, urgency = "normal" }) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [insertMessageRes] = await connection.query(
      `
      INSERT INTO messages (sender_user_id, recipient_user_id, message_content, urgency, status)
      VALUES (?, ?, ?, ?, 'sent')
      `,
      [senderUserId, recipientUserId, content, urgency]
    );

    await connection.commit();
    return await getMessage(insertMessageRes.insertId);
  } catch (err) {
    console.error("Error posting message: ", err);
    try {
      await connection.rollback();
    } catch (rollBackErr) {
      console.error("Error rolling back:", rollBackErr);
    }
    throw err;
  } finally {
    connection.release();
  }
};

const getAvgMessagesReadPerDay = async (pmId) => {
  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query(
      `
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
      ) AS daily_counts
      `,
      [pmId]
    );

    return rows[0] || { avg_messages_read_per_day: 0 };
  } catch (err) {
    console.error("Error calculating average read messages per day:", err);
    throw err;
  } finally {
    conn.release();
  }
};

const getUsersMessages = async (userId) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `
      SELECT 
        m.message_id,
        m.sender_user_id,
        su.name AS sender_name,
        m.recipient_user_id,
        ru.name AS recipient_name,
        m.message_content,
        m.urgency,
        m.status,
        m.sent_at,
        m.read_at
      FROM messages m
      JOIN users su ON su.user_id = m.sender_user_id
      JOIN users ru ON ru.user_id = m.recipient_user_id
      WHERE m.recipient_user_id = ?
      ORDER BY m.sent_at DESC
      `,
      [userId]
    );
    return rows;
  } catch (err) {
    console.error("Error retrieving user's messages: ", err);
    throw err;
  } finally {
    connection.release();
  }
};

const getUnreadMessageCount = async (userId) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `
      SELECT COUNT(*) AS unread_messages
      FROM messages m
      WHERE m.recipient_user_id = ?
        AND m.read_at IS NULL
      `,
      [userId]
    );
    return rows[0] || { unread_messages: 0 };
  } catch (err) {
    console.error("Error getting unread message count: ", err);
    throw err;
  } finally {
    connection.release();
  }
};

const updateMessageReadStatus = async (messageId) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [updateMessageResult] = await connection.query(
      `
      UPDATE messages
      SET read_at = NOW()
      WHERE message_id = ?
      `,
      [messageId]
    );

    await connection.commit();
    return updateMessageResult;
  } catch (err) {
    console.error("Error updating message read status: ", err);
    try {
      await connection.rollback();
    } catch (rollBackErr) {
      console.error("Error rolling back:", rollBackErr);
    }
    throw err;
  } finally {
    connection.release();
  }
};

module.exports = {
  getMessage,
  sendMessage,
  getAvgMessagesReadPerDay,
  getUsersMessages,
  getUnreadMessageCount,
  updateMessageReadStatus,
};
