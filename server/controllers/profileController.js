const User = require('../models/User');
const { uploadResume, uploadProfile, cloudinary } = require('../config/cloudinary');

// @desc  Update seeker profile
// @route PUT /api/profile/seeker
exports.updateSeekerProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { seekerProfile: req.body, name: req.body.name || req.user.name },
      { new: true, runValidators: true }
    );
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc  Update employer profile
// @route PUT /api/profile/employer
exports.updateEmployerProfile = async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { employerProfile: req.body, name: req.body.name || req.user.name },
      { new: true }
    );
    res.json({ success: true, user });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc  Upload resume
// @route POST /api/profile/resume
exports.uploadResume = [
  uploadResume.single('resume'),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
      const user = await User.findByIdAndUpdate(
        req.user._id,
        { 'seekerProfile.resume': req.file.path, 'seekerProfile.resumeName': req.file.originalname },
        { new: true }
      );
      res.json({ success: true, resumeUrl: req.file.path, resumeName: req.file.originalname, user });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
];

// @desc  Upload avatar
// @route POST /api/profile/avatar
exports.uploadAvatar = [
  uploadProfile.single('avatar'),
  async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
      const user = await User.findByIdAndUpdate(req.user._id, { avatar: req.file.path }, { new: true });
      res.json({ success: true, avatarUrl: req.file.path, user });
    } catch (err) {
      res.status(500).json({ success: false, message: err.message });
    }
  },
];

// @desc  Get notifications
// @route GET /api/profile/notifications
exports.getNotifications = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('notifications');
    res.json({ success: true, notifications: user.notifications.reverse() });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Mark notification read
// @route PUT /api/profile/notifications/:id/read
exports.markRead = async (req, res) => {
  try {
    await User.updateOne(
      { _id: req.user._id, 'notifications._id': req.params.id },
      { $set: { 'notifications.$.read': true } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc Mark all notifications read
// @route PUT /api/profile/notifications/read-all
exports.markAllRead = async (req, res) => {
  try {
    await User.updateOne(
      { _id: req.user._id },
      { $set: { 'notifications.$[].read': true } }
    );
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
