import { useState } from "react";
import "../AdminHome.css";

export default function PropertyManagersList({ managers, onDelete }) {
  if (!managers || managers.length === 0) {
    return <p>No property managers found.</p>;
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
        {managers.map((pm) => (
          <PropertyManagerRow
            key={pm.pm_id}
            manager={pm}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}

function PropertyManagerRow({ manager, onDelete }) {
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const handleDeleteClick = (e) => {
    if (!confirmingDelete) {
      e.preventDefault();
      setConfirmingDelete(true);
      return;
    }
    onDelete(e, manager.user_id);
  };

  return (
    <tr>
      <td className="admin-td">
        <div>{manager.name}</div>
        <div className="admin-resident-meta">
          PM #{manager.pm_id}{" "}
          <span className="admin-pill">User #{manager.user_id}</span>
        </div>
      </td>

      <td className="admin-td">
        <div>{manager.phone_number || "No phone on file"}</div>
        <div className="admin-resident-meta">
          {manager.email || "No email on file"}
        </div>
      </td>

      <td className="admin-td">
        <div>PM ID: {manager.pm_id}</div>
        <div>User ID: {manager.user_id}</div>
      </td>

      <td className="admin-td">
        <button className="btn btn-danger" onClick={handleDeleteClick}>
          {confirmingDelete ? "Confirm Delete" : "Delete"}
        </button>
      </td>
    </tr>
  );
}
