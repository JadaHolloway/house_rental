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