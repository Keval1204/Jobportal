const express = require('express');
const router  = express.Router();
const {
  applyJob, getMyApplications, getJobApplications,
  updateStatus, getEmployerApplications,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

router.post('/:jobId',            protect, authorize('jobseeker'), applyJob);
router.get('/my',                 protect, authorize('jobseeker'), getMyApplications);
router.get('/employer',           protect, authorize('employer', 'admin'), getEmployerApplications);
router.get('/job/:jobId',         protect, authorize('employer', 'admin'), getJobApplications);
router.put('/:id/status',         protect, authorize('employer', 'admin'), updateStatus);

module.exports = router;
