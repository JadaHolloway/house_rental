import { useState, useEffect } from "react";

export default function App() {
  const API_BASE = "http://localhost:5000"; // change if needed
  const [message, setMessage] = useState("—");
  const [connected, setConnected] = useState(false);
  const [busy, setBusy] = useState(false);

  // Check connection status when app loads
  useEffect(() => {
    async function checkStatus() {
      try {
        const res = await fetch(`${API_BASE}/db/status`);
        const data = await res.json();
        setConnected(Boolean(data.connected));
        setMessage(data.message || (data.connected ? "Connected" : "Disconnected"));
      } catch {
        setConnected(false);
        setMessage("Failed to reach server");
      }
    }
    checkStatus();
  }, []);

  // Open connection
  async function openConnection() {
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/db/connect`, { method: "POST" });
      const data = await res.json();
      setMessage(data.message || "Connection opened");
      setConnected(true);
    } catch {
      setMessage("Open failed");
    } finally {
      setBusy(false);
    }
  }

  // Close connection
  async function closeConnection() {
    setBusy(true);
    try {
      const res = await fetch(`${API_BASE}/db/disconnect`, { method: "POST" });
      const data = await res.json();
      setMessage(data.message || "Connection closed");
      setConnected(false);
    } catch {
      setMessage("Close failed");
    } finally {
      setBusy(false);
    }
  }

  // Styling
  const titleStyle = {
    fontSize: 36,
    fontWeight: 700,
    color: connected ? "green" : "crimson",
    textAlign: "center",
    marginTop: 24,
  };
  const buttonRow = {
    display: "flex",
    gap: 16,
    justifyContent: "center",
    marginTop: 24,
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={titleStyle}>{message}</div>
      <div style={buttonRow}>
        <button onClick={closeConnection} disabled={busy || !connected}>
          Close Connection
        </button>
        <button onClick={openConnection} disabled={busy || connected}>
          Open Connection
        </button>
      </div>
    </div>
  );
}
