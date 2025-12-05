import React, {useEffect, useState} from "react";
import CardLibrary from "../../../general/CardLibrary";
import { sampleMaintenanceRequests } from "../data/sampleMaintenanceRequest";
import api from "../../../../api";

export default React.memo(function OpenJobPage() {

    const [openRequests, setOpenRequests] = useState([])
    const [requestId, setRequestId] = useState("")


    useEffect(() => {

        const loadRequests = async () => {

            try {
                const res = await api.get(`/open_requests`)
                console.log(res.data)
                setOpenRequests(res.data)

            } catch (err) {
                console.error(err)
            }
        }

        loadRequests()
    }, [])
    const pickUpRequest = async (id) => {

        

        try {
            console.log("ID is", id)
            setRequestId(id);
            const res = await api.put(`/open_requests/${requestId}`, {
                worker_id: "3"
            })
        } catch (err) {
            console.error("Error picking up shift from gui:", err)
        }

    }

    return (
        <div>
            <CardLibrary
                items={openRequests}
                title="Open Maintenance Requests"
                
                buttonPurpose="Pickup Request"
                clickFunction={pickUpRequest}
                seekId="request_id"
            />
        </div>
    )
})