const express = require("express");
const router = express.Router();

const authenticateToken = require("../middleware/authMiddleware.js");
const {
  getMyMessages,
  getMyUnreadCount,
  markMessageRead,
  sendMessage,
  sendResidentBroadcastToPMs
} = require("../controllers/messages.controller.js");

router.get("/messages", authenticateToken, getMyMessages);

router.post("/messages", authenticateToken, sendMessage);


router.get("/messages/unread-count", authenticateToken, getMyUnreadCount);

router.patch(
  "/messages/:messageId/read",
  authenticateToken,
  markMessageRead
);

router.post(
  "/messages/resident-to-pms",
  authenticateToken,
  sendResidentBroadcastToPMs
);

module.exports = router;
