import { useState } from "react";
import ResidentBillForm from "../ResidentBillForm";
import "../AdminHome.css";

export default function ResidentsList({ residents, onDelete }) {
  if (!residents || residents.length === 0) {
    return <p>No residents found.</p>;
  }

  return (
    <table className="admin-table">
      <thead>
        <tr>
          <th className="admin-th">Name</th>
          <th className="admin-th">Lease</th>
          <th className="admin-th">Unit</th>
          <th className="admin-th">Actions</th>
        </tr>
      </thead>
      <tbody>
        {residents.map((resident) => (
          <ResidentRow
            key={resident.resident_id}
            resident={resident}
            onDelete={onDelete}
          />
        ))}
      </tbody>
    </table>
  );
}

function ResidentRow({ resident, onDelete }) {
  const [showBillForm, setShowBillForm] = useState(false);

  return (
    <>
      <tr>
        <td className="admin-td">
          <div>{resident.name}</div>
          <div className="admin-resident-meta">
            Resident #{resident.resident_id}{" "}
            <span className="admin-pill">User #{resident.user_id}</span>
          </div>
        </td>
        <td className="admin-td">{resident.lease || "—"}</td>
        <td className="admin-td">{resident.unit_id || "Unassigned"}</td>
        <td className="admin-td">
          <button
            className="btn btn-danger"
            onClick={(e) => onDelete(e, resident.user_id)}
          >
            Delete
          </button>
          <button
            className="btn btn-secondary"
            onClick={() => setShowBillForm((prev) => !prev)}
          >
            {showBillForm ? "Cancel" : "New Bill"}
          </button>
        </td>
      </tr>
      {showBillForm && (
        <tr>
          <td className="admin-td admin-bill-form-cell" colSpan={4}>
            <ResidentBillForm
              resident={resident}
              onSuccess={() => setShowBillForm(false)}
            />
          </td>
        </tr>
      )}
    </>
  );
}
