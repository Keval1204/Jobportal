const express = require('express');
const router  = express.Router();
const {
  updateSeekerProfile, updateEmployerProfile,
  uploadResume, uploadAvatar,
  getNotifications, markRead, markAllRead,
} = require('../controllers/profileController');
const { protect, authorize } = require('../middleware/auth');

router.put('/seeker',   protect, authorize('jobseeker'), updateSeekerProfile);
router.put('/employer', protect, authorize('employer'),  updateEmployerProfile);
router.post('/resume',  protect, authorize('jobseeker'), uploadResume);
router.post('/avatar',  protect, uploadAvatar);
router.get('/notifications',           protect, getNotifications);
router.put('/notifications/read-all',  protect, markAllRead);
router.put('/notifications/:id/read',  protect, markRead);

module.exports = router;
