const express = require('express');
const router  = express.Router();
const {
  getStats, getUsers, toggleUser, deleteUser,
  getAllJobs, toggleFeature,
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin'));

router.get('/stats',            getStats);
router.get('/users',            getUsers);
router.put('/users/:id/toggle', toggleUser);
router.delete('/users/:id',     deleteUser);
router.get('/jobs',             getAllJobs);
router.put('/jobs/:id/feature', toggleFeature);

module.exports = router;
