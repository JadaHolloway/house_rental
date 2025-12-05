import React, {useEffect, useState} from "react";
import CardLibrary from "../../../general/CardLibrary";
import api from "../../../../api";

export default React.memo(function AssignedJobPage() {

    const [assignedRequests, setAssignedRequests] = useState([])
    const [requestId, setRequestId] = useState("")


    useEffect(() => {

        const loadRequests = async () => {

            try {
                const res = await api.get(`/assigned_jobs/3`)
                console.log(res.data)
                setAssignedRequests(res.data)

            } catch (err) {
                console.error(err)
            }
        }

        loadRequests()
    }, [])

    const completeRequest = async (id) => {
        try {
            const res = await api.put(`/complete_request/${id}`, {
            worker_id: 3  // Replace with logged-in worker later
            });
            console.log(res.data.message);
        } catch (err) {
            console.error("Error marking request complete:", err);
        }
    };
    return (
        <div>
            <CardLibrary
                items={assignedRequests}
                title="Open Maintenance Requests"
                
                buttonPurpose="Mark as finished"
                clickFunction={completeRequest}
                seekId="request_id"
            />
        </div>
    )
})