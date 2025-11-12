import React, {useState} from "react";

import Priority from "./subComponents/MaintenanceFieldsets/Priority";
import Category from "./subComponents/MaintenanceFieldsets/Category";
import Location from "./subComponents/MaintenanceFieldsets/Location";
import Description from "./subComponents/MaintenanceFieldsets/Description";
import AccessInstructions from "./subComponents/MaintenanceFieldsets/AccessInstructions";
import EntrancePermission from "./subComponents/MaintenanceFieldsets/EntrancePermission";
import Attachment from "./subComponents/MaintenanceFieldsets/Attachment";

export default React.memo(function MaintenancePage( {} ) {




    const [maintenanceRequestNotes, setMaintenanceRequestNotes] = useState("");
    const [maintenanceRequestUrgency, setMaintenanceRequestUrgency] = useState("");
    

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


            } catch (err) {
                console.error("Error submitting maintenance request:", err)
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