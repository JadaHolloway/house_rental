const express = require('express')
const router = express.Router();

const {
    allOpenJobsController,
    pickupRequestController,

    allAssignedJobsController,
    completeRequestController
} = require('../controllers/maintenance.controller.js')

router.get(`/open_requests`, allOpenJobsController)
router.put('/open_requests/:request_id', pickupRequestController)


router.get(`/assigned_jobs/:worker_id`, allAssignedJobsController)
router.put(`/complete_request/:request_id`, completeRequestController);

module.exports = router