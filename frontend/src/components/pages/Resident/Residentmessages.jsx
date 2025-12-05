import { useEffect, useState } from "react";
import api from "../../../api";
import "./ResidentMessages.css";

export default function ResidentMessages() {
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [messageText, setMessageText] = useState("");
  const [urgency, setUrgency] = useState("normal");
  const [sending, setSending] = useState(false);

  const fetchMessages = async () => {
    try {
      setLoading(true);
      setError("");

      const [msgsRes, unreadRes] = await Promise.all([
        api.get("/messages"),
        api.get("/messages/unread-count"),
      ]);

      const sorted = [...(msgsRes.data || [])].sort(
        (a, b) => new Date(a.sent_at) - new Date(b.sent_at)
      );

      setMessages(sorted);
      setUnreadCount(unreadRes.data?.unread_messages ?? 0);
    } catch (err) {
      console.error("Error loading messages", err);
      setError("Error loading messages.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  const handleClickMessage = async (message) => {
    if (message.read_at) return;

    try {
      await api.patch(`/messages/${message.message_id}/read`);

      setMessages((prev) =>
        prev.map((m) =>
          m.message_id === message.message_id
            ? { ...m, read_at: new Date().toISOString(), status: "read" }
            : m
        )
      );

      setUnreadCount((prev) => (prev > 0 ? prev - 1 : 0));
    } catch (err) {
      console.error("Error marking message read", err);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    setError("");

    if (!messageText.trim()) {
      setError("Please enter a message before sending.");
      return;
    }

    try {
      setSending(true);

      await api.post("/messages/resident-to-pms", {
        message_content: messageText.trim(),
        urgency,
      });

      setMessageText("");
      setUrgency("normal");
      await fetchMessages();
    } catch (err) {
      console.error("Error sending message:", err);
      setError("Could not send your message. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="res-msg-page">
      <div className="res-msg-header">
        <h1 className="res-msg-title">Messages</h1>
        <span className="res-msg-pill">{unreadCount} unread</span>
      </div>

      {error && <div className="res-msg-error">{error}</div>}

      <form className="res-msg-form" onSubmit={handleSendMessage}>
        <label className="res-msg-field">
          <span className="res-msg-label">
            Send a message to property management
          </span>
          <textarea
            className="res-msg-textarea"
            rows={3}
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type your message here…"
          />
        </label>

        <div className="res-msg-form-row">
          <label className="res-msg-field-inline">
            <span className="res-msg-label-inline">Urgency</span>
            <select
              className="res-msg-select"
              value={urgency}
              onChange={(e) => setUrgency(e.target.value)}
            >
              <option value="low">Low</option>
              <option value="normal">Normal</option>
              <option value="high">High</option>
            </select>
          </label>

          <button
            type="submit"
            className="res-msg-submit"
            disabled={sending}
          >
            {sending ? "Sending..." : "Send Message"}
          </button>
        </div>
      </form>

      {loading ? (
        <div className="res-msg-loading">Loading messages…</div>
      ) : messages.length === 0 ? (
        <div className="res-msg-empty">
          You don&apos;t have any messages yet.
        </div>
      ) : (
        <div className="res-msg-list">
          {messages.map((msg) => {
            const isUnread = !msg.read_at;
            return (
              <div
                key={msg.message_id}
                className={
                  "res-msg-row" + (isUnread ? " res-msg-row--unread" : "")
                }
                onClick={() => handleClickMessage(msg)}
              >
                <div className="res-msg-row-content">
                  {msg.message_content}
                </div>
                <div className="res-msg-row-meta">
                  <span>
                    From:{" "}
                    {msg.sender_username
                      ? msg.sender_username
                      : `User #${msg.sender_user_id}`}
                  </span>
                  <span>
                    {msg.sent_at
                      ? new Date(msg.sent_at).toLocaleString()
                      : "Unknown time"}
                  </span>
                  {isUnread && <span className="res-msg-badge">Unread</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
