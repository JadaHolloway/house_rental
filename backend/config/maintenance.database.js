const pool = require("./database.js")

const allOpenJobsQuery = async () => {

    try {

        const [result] = await pool.query(`

            SELECT *
            FROM requests
            INNER JOIN request_properties
                ON requests.request_id = request_properties.request_id
            WHERE assigned_worker_id IS NULL
        `)
        
        console.log(result)
        return result
    } catch (err) {
        console.error("Error querying for all open jobs", err)

    }
}

const allAssignedJobsQuery = async (worker_id) => {

    try {
        const [result] = await pool.query(`
            SELECT *
            FROM requests
            INNER JOIN request_properties
                ON requests.request_id = request_properties.request_id
            WHERE requests.assigned_worker_id = ? 
            
        `, [worker_id])

        return result
    } catch (err) {
        console.error("Error retrieving assigned jobs")

    }
}
const pickupRequestQuery = async (worker_id, request_id) => {

    try {

        const [result] = await pool.query(`
            UPDATE requests
            SET assigned_worker_id = ?
            WHERE request_id = ?
            `, [worker_id, request_id])
        console.log("Pickup result result: ", result )
        return result
    } catch (err) {

        console.error("Error picking up request: ", err)
    }
}

const completeRequestQuery = async (worker_id, request_id) => {
  try {
    const [result] = await pool.query(`
      UPDATE requests
      SET status_id = 4,    -- 4 = closed
          assigned_worker_id = ?
      WHERE request_id = ?
    `, [worker_id, request_id]);

    console.log("Completion result:", result);
    return result;
  } catch (err) {
    console.error("Error marking request as complete:", err);
    throw err;
  }
};



module.exports = {
    allOpenJobsQuery,
    allAssignedJobsQuery,
    pickupRequestQuery,
    completeRequestQuery
    
}


