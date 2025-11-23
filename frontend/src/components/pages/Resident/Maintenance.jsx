import React, {useState, useEffect} from "react";
import api from "../../../api";

import Priority from "./subComponents/MaintenanceFieldsets/Priority";
import Category from "./subComponents/MaintenanceFieldsets/Category";
import Location from "./subComponents/MaintenanceFieldsets/Location";
import Description from "./subComponents/MaintenanceFieldsets/Description";
import AccessInstructions from "./subComponents/MaintenanceFieldsets/AccessInstructions";
import EntrancePermission from "./subComponents/MaintenanceFieldsets/EntrancePermission";
import Attachment from "./subComponents/MaintenanceFieldsets/Attachment";

export default React.memo(function MaintenancePage( {} ) {

    const [residentData, setResidentData] = useState({});
    const [maintenanceRequestNotes, setMaintenanceRequestNotes] = useState("");
    const [maintenanceRequestUrgency, setMaintenanceRequestUrgency] = useState("");
    
    useEffect(() => {
        const fetchResidentData = async () => {
            try {
                const res = await api.get('/res/home/13')
                setResidentData(res.data[0])
                console.log(res.data[0])
            } catch (err) {
                console.error("Error fetching resident data")
            }
        }

        fetchResidentData();
    }, [])

    const handleMaintenanceRequest = (e) => {
        e.preventDefault()

        const submitRequest = async () => {
            try {

                const residentRequestData = {
                    resident_id: residentData.resident_id,
                    unit_id: residentData.unit_id
                }

                const requestData = {
                    urgency: maintenanceRequestUrgency,
                    notes: maintenanceRequestNotes
                }

                await api.post('/res/home/maintenance-request', { residentRequestData: residentRequestData, requestData: requestData })

                alert("Maintenance request submitted successfully!");
                
                // Clear form
                setMaintenanceRequestNotes("");
                setMaintenanceRequestUrgency("");

            } catch (err) {
                console.error("Error submitting maintenance request:", err)
                alert("Failed to submit maintenance request.");
            }
        }

        submitRequest();
    }

    return (
        <div>
            <h3>Submit Maintenance Request</h3>
            <form onSubmit={(e) => handleMaintenanceRequest(e)}>

                <Priority />
                <Category />
                <Location />
                <Description />
                <AccessInstructions />
                <EntrancePermission />
                <Attachment />
                
                <button type="submit">Submit Request</button>
            </form>
        </div>
    )
})