import { useState } from "react";
import "../AdminHome.css";

export default function WorkersList({ workers, onDelete }) {
  if (!workers || workers.length === 0) {
    return <p>No maintenance workers found.</p>;
  }

  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th className="admin-th">Name</th>
          <th className="admin-th">Contact</th>
          <th className="admin-th">IDs</th>
          <th className="admin-th">Actions</th>
        </tr>
      </thead>
      <tbody>
        {workers.map((worker) => (
          <WorkerRow
            key={worker.worker_id}
            worker={worker}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}

function WorkerRow({ worker, onDelete }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const handleDeleteClick = (e) => {
    if (!confirmingDelete) {
      e.preventDefault();
      setConfirmingDelete(true);
      return;
    }

    onDelete(e, worker.user_id);
  };

  return (
    <tr>
      <td className="admin-td">
        <div>{worker.name}</div>
        <div className="admin-resident-meta">
          Worker #{worker.worker_id}{" "}
          <span className="admin-pill">User #{worker.user_id}</span>
        </div>
      </td>

      <td className="admin-td">
        <div>{worker.phone_number || "No phone on file"}</div>
        <div className="admin-resident-meta">
          {worker.email || "No email on file"}
        </div>
      </td>

      <td className="admin-td">
        <div>Worker ID: {worker.worker_id}</div>
        <div>User ID: {worker.user_id}</div>
      </td>

      <td className="admin-td">
        <button
          className="btn btn-danger"
          onClick={handleDeleteClick}
        >
          {confirmingDelete ? "Confirm Delete" : "Delete"}
        </button>
        
      </td>
    </tr>
  );
}
