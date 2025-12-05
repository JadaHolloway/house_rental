import { useEffect, useState } from "react";
import api from "../../../api";
import "./AdminMessages.css";

export default function AdminMessages() {
  const [messages, setMessages] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [unreadCount, setUnreadCount] = useState(0);
  const [markingRead, setMarkingRead] = useState(false);

  const [composeOpen, setComposeOpen] = useState(false);
  const [composeRecipientUsername, setComposeRecipientUsername] = useState("");
  const [composeUrgency, setComposeUrgency] = useState("normal");
  const [composeContent, setComposeContent] = useState("");
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState("");

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        setLoading(true);
        setError("");

        const [messagesRes, unreadRes] = await Promise.all([
          api.get("/messages"),
          api.get("/messages/unread-count"),
        ]);

        const msgs = Array.isArray(messagesRes.data) ? messagesRes.data : [];
        setMessages(msgs);
        setUnreadCount(unreadRes.data?.unread_messages ?? 0);

        if (msgs.length > 0) {
          setSelected(msgs[0]);
        } else {
          setSelected(null);
        }
      } catch (err) {
        console.error("Error fetching messages:", err);
        setError("Error loading messages.");
        setMessages([]);
        setSelected(null);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();
  }, []);

  const formatDateTime = (value) => {
    if (!value) return "N/A";
    try {
      return new Date(value).toLocaleString();
    } catch {
      return value;
    }
  };

  const isUnread = (msg) => !msg.read_at;

  const handleSelect = (msg) => {
    setSelected(msg);
  };

  const handleMarkRead = async () => {
    if (!selected) return;
    if (selected.read_at) return;

    try {
      setMarkingRead(true);
      await api.patch(`/messages/${selected.message_id}/read`);

      const now = new Date().toISOString();
      setMessages((prev) =>
        prev.map((m) =>
          m.message_id === selected.message_id
            ? { ...m, read_at: now, status: "read" }
            : m
        )
      );
      setSelected((prev) =>
        prev ? { ...prev, read_at: now, status: "read" } : prev
      );
      setUnreadCount((prev) => (prev > 0 ? prev - 1 : 0));
    } catch (err) {
      console.error("Error marking message as read:", err);
      alert("Could not mark message as read. Please try again.");
    } finally {
      setMarkingRead(false);
    }
  };


  const openCompose = (presetUsername = "") => {
    setComposeOpen(true);
    setSendError("");
    setComposeRecipientUsername(presetUsername || "");
    setComposeUrgency("normal");
    setComposeContent("");
  };

  const handleReplyClick = () => {
    if (!selected) return;
    openCompose(selected.sender_username || "");
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!composeRecipientUsername.trim() || !composeContent.trim()) return;

    try {
      setSending(true);
      setSendError("");

      const payload = {
        recipient_username: composeRecipientUsername.trim(),
        message_content: composeContent.trim(),
        urgency: composeUrgency,
      };

      const res = await api.post("/messages", payload);
      const created = res.data;

      setMessages((prev) => [created, ...prev]);
      setSelected(created);

      setComposeRecipientUsername("");
      setComposeContent("");
      setComposeUrgency("normal");
      setComposeOpen(false);
    } catch (err) {
      console.error("Error sending message:", err);
      setSendError(
        err.response?.data?.message ||
          "Could not send message. Please try again."
      );
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="admin-messages-page">
      <header className="admin-messages-header">
        <div className="admin-messages-header-main">
          <h1 className="admin-messages-title">
            Messages
            {unreadCount > 0 && (
              <span className="admin-messages-unread-badge">
                {unreadCount} unread
              </span>
            )}
          </h1>
          <p className="admin-messages-subtitle">
            View and manage messages sent to your account.
          </p>
        </div>

        <button
          type="button"
          className="btn-primary"
          onClick={() => openCompose()}
        >
          New Message
        </button>
      </header>

      {loading && <p className="admin-messages-loading">Loading messages...</p>}
      {error && <p className="admin-messages-error">{error}</p>}

      {!loading && !error && (
        <section className="admin-messages-content">
          {/* Left: list */}
          <div className="admin-messages-list">
            {messages.length === 0 ? (
              <p className="admin-messages-empty">No messages found.</p>
            ) : (
              <ul className="messages-list">
                {messages.map((msg) => (
                  <li
                    key={msg.message_id}
                    className={
                      "messages-list-item" +
                      (selected && selected.message_id === msg.message_id
                        ? " selected"
                        : "") +
                      (isUnread(msg) ? " unread" : "")
                    }
                    onClick={() => handleSelect(msg)}
                  >
                    <div className="msg-item-header">
                      <span className="msg-item-from">
                        From:{" "}
                        {msg.sender_username
                          ? msg.sender_username
                          : `User #${msg.sender_user_id}`}
                      </span>
                      <span className="msg-item-date">
                        {formatDateTime(msg.sent_at)}
                      </span>
                    </div>

                    <div className="msg-item-body">
                      {msg.message_content
                        ? msg.message_content.length > 80
                          ? msg.message_content.slice(0, 80) + "..."
                          : msg.message_content
                        : "(No content)"}
                    </div>

                    <div className="msg-item-footer">
                      <span
                        className={
                          "msg-item-status-badge " + (msg.status || "")
                        }
                      >
                        {msg.status || (isUnread(msg) ? "unread" : "read")}
                      </span>
                      {msg.urgency && (
                        <span
                          className={
                            "msg-item-urgency-badge " + msg.urgency
                          }
                        >
                          {msg.urgency}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="admin-messages-detail">
            {selected ? (
              <>
                <div className="message-detail-card">
                  <div className="message-detail-header">
                    <h2>
                      Message from{" "}
                      {selected.sender_username ||
                        `User #${selected.sender_user_id}`}
                    </h2>
                    <div className="message-detail-meta">
                      <span>{formatDateTime(selected.sent_at)}</span>
                      {selected.urgency && (
                        <span
                          className={
                            "msg-item-urgency-badge detail " +
                            selected.urgency
                          }
                        >
                          {selected.urgency}
                        </span>
                      )}
                      <span
                        className={
                          "msg-item-status-badge detail " +
                          (selected.status || "")
                        }
                      >
                        {selected.status ||
                          (isUnread(selected) ? "unread" : "read")}
                      </span>
                    </div>
                  </div>

                  <div className="message-detail-body">
                    {selected.message_content || "(No content)"}
                  </div>

                  <div className="message-detail-actions">
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={handleMarkRead}
                      disabled={!isUnread(selected) || markingRead}
                    >
                      {isUnread(selected)
                        ? markingRead
                          ? "Marking..."
                          : "Mark as Read"
                        : "Already Read"}
                    </button>

                    <button
                      type="button"
                      className="btn-secondary"
                      onClick={handleReplyClick}
                    >
                      Reply
                    </button>
                  </div>
                </div>

                {composeOpen && (
                  <div className="message-compose-card">
                    <h3>Send Message</h3>
                    {sendError && (
                      <p className="admin-messages-error">{sendError}</p>
                    )}
                    <form
                      onSubmit={handleSendMessage}
                      className="message-compose-form"
                    >
                      <label>
                        To (Username)
                        <input
                          type="text"
                          className="admin-input"
                          value={composeRecipientUsername}
                          onChange={(e) =>
                            setComposeRecipientUsername(e.target.value)
                          }
                          placeholder="e.g. pm-test"
                          required
                        />
                      </label>

                      <label>
                        Urgency
                        <select
                          className="admin-input"
                          value={composeUrgency}
                          onChange={(e) => setComposeUrgency(e.target.value)}
                        >
                          <option value="low">Low</option>
                          <option value="normal">Normal</option>
                          <option value="high">High</option>
                        </select>
                      </label>

                      <label>
                        Message
                        <textarea
                          className="admin-textarea"
                          rows={4}
                          value={composeContent}
                          onChange={(e) => setComposeContent(e.target.value)}
                          required
                        />
                      </label>

                      <div className="message-compose-actions">
                        <button
                          type="submit"
                          className="btn-primary"
                          disabled={sending}
                        >
                          {sending ? "Sending..." : "Send Message"}
                        </button>
                        <button
                          type="button"
                          className="btn-secondary"
                          onClick={() => {
                            setComposeOpen(false);
                            setSendError("");
                          }}
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </>
            ) : (
              <p className="admin-messages-empty-detail">
                Select a message to view details.
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
