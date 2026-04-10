const User        = require('../models/User');
const Job         = require('../models/Job');
const Application = require('../models/Application');

// @desc  Get admin dashboard stats
// @route GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalJobs, totalApplications, totalEmployers, totalSeekers, activeJobs] =
      await Promise.all([
        User.countDocuments(),
        Job.countDocuments(),
        Application.countDocuments(),
        User.countDocuments({ role: 'employer' }),
        User.countDocuments({ role: 'jobseeker' }),
        Job.countDocuments({ status: 'active' }),
      ]);

    const recentUsers = await User.find().sort('-createdAt').limit(5).select('name email role createdAt avatar');
    const recentJobs  = await Job.find().sort('-createdAt').limit(5).populate('employer', 'name employerProfile.companyName');

    const appByStatus = await Application.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);

    res.json({
      success: true,
      stats: { totalUsers, totalJobs, totalApplications, totalEmployers, totalSeekers, activeJobs },
      recentUsers,
      recentJobs,
      appByStatus,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get all users
// @route GET /api/admin/users
exports.getUsers = async (req, res) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const query = role ? { role } : {};
    const skip  = (Number(page) - 1) * Number(limit);
    const total = await User.countDocuments(query);
    const users = await User.find(query).sort('-createdAt').skip(skip).limit(Number(limit));
    res.json({ success: true, total, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Toggle user active status
// @route PUT /api/admin/users/:id/toggle
exports.toggleUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isActive = !user.isActive;
    await user.save({ validateBeforeSave: false });
    res.json({ success: true, isActive: user.isActive, message: `User ${user.isActive ? 'activated' : 'deactivated'}` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Delete user
// @route DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get all jobs (admin)
// @route GET /api/admin/jobs
exports.getAllJobs = async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const query = status ? { status } : {};
    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Job.countDocuments(query);
    const jobs  = await Job.find(query).populate('employer', 'name employerProfile.companyName').sort('-createdAt').skip(skip).limit(Number(limit));
    res.json({ success: true, total, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Feature / unfeature job
// @route PUT /api/admin/jobs/:id/feature
exports.toggleFeature = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });
    job.isFeatured = !job.isFeatured;
    await job.save({ validateBeforeSave: false });
    res.json({ success: true, isFeatured: job.isFeatured });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
