const { 
    allOpenJobsQuery,
    allAssignedJobsQuery,
    pickupRequestQuery,
    completeRequestQuery  

} = require('../config/maintenance.database.js');

const allOpenJobsController = async (req, res) => {

    try {


        const openJobs = await allOpenJobsQuery()

        const normalizedJobs = JSON.parse(JSON.stringify(openJobs));
        res.json(normalizedJobs)
    } catch (err) {
        console.error('Error fetching open jobs:', err);
        res.status(500).json({ message: 'Error fetching residents' });
        
    }
}


const allAssignedJobsController = async (req, res) => {

    try {

        const {worker_id} =  req.params
        const assignedJobs = await allAssignedJobsQuery(worker_id)

        const normalizedJobs = JSON.parse(JSON.stringify(assignedJobs));
        res.json(normalizedJobs)
    } catch (err) {
        console.error('Error fetching open jobs:', err);
        res.status(500).json({ message: 'Error fetching residents' });
        
    }
}




const pickupRequestController = async (req, res) => {
  const { request_id } = req.params;     // from URL
  const { worker_id } = req.body;        // from request body

  try {
    const result = await pickupRequestQuery(worker_id, request_id);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Request not found' });
    }

    res.status(200).json({ message: `Request #${request_id} assigned to worker ${worker_id}` });
  } catch (err) {
    console.error('Error letting worker pick up request:', err);
    res.status(500).json({ message: 'Error assigning worker to request' });
  }
};

const completeRequestController = async (req, res) => {
  const { request_id } = req.params;   // from URL
  const { worker_id } = req.body;      // from request body

  try {
    const result = await completeRequestQuery(worker_id, request_id);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "Request not found" });
    }

    res.status(200).json({
      message: `Request #${request_id} marked as complete by worker ${worker_id}`
    });
  } catch (err) {
    console.error("Error marking request as complete:", err);
    res.status(500).json({ message: "Error completing request" });
  }
};


module.exports = {
    allOpenJobsController,
    allAssignedJobsController,
    pickupRequestController,
    completeRequestController

}