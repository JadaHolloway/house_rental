const {
  getUsersMessages,
  getUnreadMessageCount,
  updateMessageReadStatus,
  createMessage,
  getAllPropertyManagerUserIds
} = require("../config/messages.database");

const getMyMessages = async (req, res) => {
  try {
    const userId = req.user.userId;


    const messages = await getUsersMessages(userId);
    res.json(messages);
  } catch (err) {
    console.error("Error fetching messages:", err);
    res.status(500).json({ message: "Error fetching messages" });
  }
};


const getMyUnreadCount = async (req, res) => {
  try {
    const userId = req.user.userId;

    const unread = await getUnreadMessageCount(userId);
    res.json({ unread_messages: unread });
  } catch (err) {
    console.error("Error fetching unread count:", err);
    res.status(500).json({ message: "Error fetching unread count" });
  }
};

const markMessageRead = async (req, res) => {
  try {
    const { messageId } = req.params;

    await updateMessageReadStatus(messageId);
    res.json({ success: true });
  } catch (err) {
    console.error("Error updating message status:", err);
    res.status(500).json({ message: "Error updating message status" });
  }
};

const sendMessage = async (req, res) => {
  try {
    const senderId = req.user.userId;

    const {
      recipient_username,
      recipient_user_id,  
      message_content,
      urgency,
    } = req.body;

    if (!message_content || !message_content.trim()) {
      return res
        .status(400)
        .json({ message: "message_content is required." });
    }

    let recipientId = null;

    if (recipient_username) {
      const user = await findUserByUsername(recipient_username);
      if (!user) {
        return res
          .status(404)
          .json({ message: "Recipient username not found." });
      }
      recipientId = user.user_id;
    } else if (recipient_user_id) {
      recipientId = Number(recipient_user_id);
    } else {
      return res.status(400).json({
        message: "recipient_username or recipient_user_id is required.",
      });
    }

    const cleanUrgency =
      urgency === "low" || urgency === "high" ? urgency : "normal";

    const newMessage = await createMessage({
      sender_user_id: senderId,
      recipient_user_id: recipientId,
      message_content: message_content.trim(),
      urgency: cleanUrgency,
    });

    res.status(201).json(newMessage);
  } catch (err) {
    console.error("Error sending message:", err);
    res.status(500).json({ message: "Error sending message" });
  }
};

const sendResidentBroadcastToPMs = async (req, res) => {
  try {
    const senderId = req.user.userId || req.user.user_id;
    const roleId = req.user.roleId || req.user.role_id;

    if (roleId !== 3) {
      return res.status(403).json({
        message: "Only residents can broadcast to property managers.",
      });
    }

    const { message_content, urgency } = req.body;

    if (!message_content || !message_content.trim()) {
      return res
        .status(400)
        .json({ message: "message_content is required." });
    }

    const pmUserIds = await getAllPropertyManagerUserIds();

    if (!pmUserIds || pmUserIds.length === 0) {
      return res.status(500).json({
        message: "No property managers found to receive the message.",
      });
    }

    const cleanUrgency =
      urgency === "low" || urgency === "high" ? urgency : "normal";

    const createdMessages = [];
    for (const pmId of pmUserIds) {
      const msg = await createMessage({
        sender_user_id: senderId,
        recipient_user_id: pmId,
        message_content: message_content.trim(),
        urgency: cleanUrgency,
      });
      createdMessages.push(msg);
    }

    return res.status(201).json({
      message: "Broadcast sent to all property managers.",
      recipients: pmUserIds,
      messages_created: createdMessages.length,
      details: createdMessages,
    });
  } catch (err) {
    console.error("Error sending resident broadcast to PMs:", err);
    res.status(500).json({ message: "Error sending broadcast message" });
  }
};

module.exports = {
  getMyMessages,
  getMyUnreadCount,
  markMessageRead,
  sendMessage,
  sendResidentBroadcastToPMs,    
};
