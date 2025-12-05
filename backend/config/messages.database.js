const pool = require("./database");

const getUsersMessages = async (userId) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `
      SELECT
        m.message_id,
        m.sender_user_id,
        m.recipient_user_id,
        m.message_content,
        m.urgency,
        m.sent_at,
        m.read_at,
        m.status,
        u_sender.username AS sender_username   -- 👈 NEW
      FROM messages m
      JOIN users u_sender
        ON m.sender_user_id = u_sender.user_id
      WHERE m.recipient_user_id = ?
        AND m.status <> 'archived'
      ORDER BY m.sent_at ASC
      `,
      [userId]
    );
    return rows;
  } catch (err) {
    console.error("Error retrieving users messages: ", err);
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
        AND m.status <> 'archived'
      `,
      [userId]
    );
    return rows[0]?.unread_messages ?? 0;
  } catch (err) {
    console.error("Error getting unread message count: ", err);
    throw err;
  } finally {
    connection.release();
  }
};

// Mark a single message as read (set read_at = NOW())
const updateMessageReadStatus = async (messageId) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.query(
      `
      UPDATE messages
      SET
        read_at = IF(read_at IS NULL, NOW(), read_at),
        status  = 'read'
      WHERE message_id = ?
      `,
      [messageId]
    );

    await connection.commit();
    return result;
  } catch (err) {
    console.error("Error updating message read status: ", err);
    try {
      await connection.rollback();
    } catch (rollbackErr) {
      console.error("Rollback failed:", rollbackErr);
    }
    throw err;
  } finally {
    connection.release();
  }
};

const createMessage = async ({ sender_user_id, recipient_user_id, message_content, urgency }) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [result] = await connection.query(
      `
      INSERT INTO messages (
        sender_user_id,
        recipient_user_id,
        message_content,
        urgency
      )
      VALUES (?, ?, ?, ?)
      `,
      [sender_user_id, recipient_user_id, message_content, urgency]
    );

    const insertedId = result.insertId;

    const [rows] = await connection.query(
      `
      SELECT
        message_id,
        sender_user_id,
        recipient_user_id,
        message_content,
        urgency,
        sent_at,
        read_at,
        status
      FROM messages
      WHERE message_id = ?
      `,
      [insertedId]
    );

    await connection.commit();
    return rows[0];
  } catch (err) {
    console.error("Error creating message:", err);
    try {
      await connection.rollback();
    } catch (rollbackErr) {
      console.error("Rollback failed:", rollbackErr);
    }
    throw err;
  } finally {
    connection.release();
  }
};

const getAllPropertyManagerUserIds = async () => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query(
      `
      SELECT u.user_id
      FROM users u
      WHERE u.role_id = 1
        AND (u.status_id IS NULL OR u.status_id = 1)
      `
    );
    return rows.map((r) => r.user_id);
  } catch (err) {
    console.error("Error fetching PM user_ids:", err);
    throw err;
  } finally {
    connection.release();
  }
};

module.exports = {
  getUsersMessages,
  getUnreadMessageCount,
  updateMessageReadStatus,
  createMessage,    
  getAllPropertyManagerUserIds 
};



if (require.main === module) {
  (async () => {
    try {
      const testUserId = 42; 

      console.log("=== Testing getUsersMessages for user_id =", testUserId, "===\n");
      const messages = await getUsersMessages(testUserId);
      console.log("Messages rows:", messages.length);
      console.dir(messages, { depth: null });

      console.log("\n=== Testing getUnreadMessageCount for user_id =", testUserId, "===\n");
      const unread = await getUnreadMessageCount(testUserId);
      console.log("Unread messages count:", unread);
    } catch (err) {
      console.error("Error in messages.database main test:", err);
    } finally {
      try {
        await pool.end();
      } catch (e) {
      }
    }
  })();
}