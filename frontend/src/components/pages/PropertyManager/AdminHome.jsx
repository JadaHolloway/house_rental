import { useState, useEffect } from "react"
import api from "../../../api"

export default function AdminHome() {
    const [residentData, setResidentData] = useState([])
    const [newResName, setNewResName] = useState("")
    const [newPhone, setNewPhone] = useState("")
    const [newEmail, setNewEmail] = useState("")
    const [newPassword, setNewPassword] = useState("")
    const [newUsername, setNewUsername] = useState("")
    const [newLease, setNewLease] = useState("")
    
    useEffect(() => {
        console.log("Admin Mounted")

        const fetchResidents = async () => {
            try {
                const response = await api.get("residents")
                console.log(response.data)
                setResidentData(response.data)
            } catch (err) {
                console.error("Error fetching residents: ", err)
            }
        }

        fetchResidents()
    }, [])

    // ADD THIS FUNCTION
    const createBill = async (resident) => {
        try {
            // Validate resident has required fields
            if (!resident.unit_id || !resident.resident_id) {
                return alert("Missing unit_id or resident_id for this resident.");
            }

            // Get bill amount
            const amountStr = window.prompt("Bill amount (e.g. 1550.00):");
            if (!amountStr) return;
            
            const amount = parseFloat(amountStr);
            if (isNaN(amount) || amount <= 0) {
                return alert("Invalid amount. Please enter a positive number.");
            }

            // Get due date
            const due = window.prompt("Due date (YYYY-MM-DD):");
            if (!due) return;
            
            // Validate date format
            const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
            if (!dateRegex.test(due)) {
                return alert("Invalid date format. Please use YYYY-MM-DD.");
            }

            // Get bill type - must match enum values
            const billType = window.prompt(
                "Bill type:\n- rent\n- water\n- electric\n- maintenance\n- other", 
                "rent"
            )?.toLowerCase();
            
            const validTypes = ['rent', 'water', 'electric', 'maintenance', 'other'];
            if (!billType || !validTypes.includes(billType)) {
                return alert("Invalid bill type. Must be: rent, water, electric, maintenance, or other");
            }

            const payload = {
                unit_id: resident.unit_id,
                resident_id: resident.resident_id,
                bill_type: billType,
                total_amount: amount,
                due_date: due
            };

            console.log("Creating bill with payload:", payload);
            await api.post("pm/bills", payload);
            alert(`Bill created successfully for ${resident.name}`);
            
        } catch (err) {
            console.error("Error creating bill:", err);
            const errorMsg = err.response?.data?.message || err.message || "Unknown error";
            alert(`Failed to create bill: ${errorMsg}`);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            const userData = {
                name: newResName,
                phone_number: newPhone,
                email: newEmail,
                password_hash: newPassword,
                username: newUsername,
                status_id: 1
            }

            const residentData = {
                lease: newLease,
                is_insured: 0,
                move_in_date: "2025-11-01",
                move_out_date: "2026-11-01",
            }

            await api.post("residents", {userData: userData, residentData: residentData})
        } catch (err) {
            console.error("Error adding resident: ", err)
        }
    }

    const handleDelete = async (e, user_id) => {
        e.preventDefault();

        try {
            await api.delete(`users/${user_id}`);
            setResidentData((prev) => prev.filter((r) => r.user_id !== user_id));
        } catch (err) {
            console.error("Error deleting user: ", err)
        }
    }

    return (
        <div> 
            Hello from AdminHome
            <div>
                <h2>Residents List</h2>
                <div>
                    {residentData.map((resident) => {
                        return (
                            <div key={resident.resident_id} >
                                <p>Name {resident.name}</p>
                                <p>Lease: {resident.lease}</p>
                                <button onClick={(e) => handleDelete(e, resident.user_id)}>Delete</button>
                                {/* ADD THIS BUTTON */}
                                <button onClick={() => createBill(resident)} style={{ marginLeft: '8px' }}>
                                    Create Bill
                                </button>
                            </div>
                        )
                    })}
                </div>
                <form onSubmit={(e) => handleSubmit(e)}>
                    <h2> Add resident </h2>
                    <input type="text" placeholder="name" 
                        value={newResName} onChange={(e) => {setNewResName(e.target.value)}}
                    />
                    <input type="text" placeholder="phone" 
                        value={newPhone} onChange={(e) => {setNewPhone(e.target.value)}}
                    />
                    <input type="text" placeholder="email" 
                        value={newEmail} onChange={(e) => {setNewEmail(e.target.value)}}
                    />
                    <input type="text" placeholder="password" 
                        value={newPassword} onChange={(e) => {setNewPassword(e.target.value)}}
                    />
                    <input type="text" placeholder="username" 
                        value={newUsername} onChange={(e) => {setNewUsername(e.target.value)}}
                    />
                    <input type="text" placeholder="lease" 
                        value={newLease} onChange={(e) => {setNewLease(e.target.value)}}
                    />
                    <input type="submit" value="Add Resident"></input>
                </form>
            </div>
        </div>
    )
}