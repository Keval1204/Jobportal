const Application = require('../models/Application');
const Job         = require('../models/Job');
const User        = require('../models/User');
const { sendEmail, emailTemplates } = require('../utils/email');

// @desc  Apply for a job
// @route POST /api/applications/:jobId
exports.applyJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId).populate('employer');
    if (!job || job.status !== 'active')
      return res.status(404).json({ success: false, message: 'Job not found or closed' });

    const alreadyApplied = await Application.findOne({ job: job._id, applicant: req.user._id });
    if (alreadyApplied)
      return res.status(400).json({ success: false, message: 'Already applied to this job' });

    const { coverLetter } = req.body;
    const applicant = await User.findById(req.user._id);

    if (!applicant.seekerProfile?.resume)
      return res.status(400).json({ success: false, message: 'Please upload a resume before applying' });

    const application = await Application.create({
      job:        job._id,
      applicant:  req.user._id,
      employer:   job.employer._id,
      coverLetter,
      resumeUrl:  applicant.seekerProfile.resume,
      resumeName: applicant.seekerProfile.resumeName,
    });

    // Increment applicant count
    job.applicantsCount += 1;
    await job.save({ validateBeforeSave: false });

    // Notify applicant
    const tmpl1 = emailTemplates.applicationReceived(applicant.name, job.title, job.employer.employerProfile?.companyName || job.employer.name);
    sendEmail({ to: applicant.email, ...tmpl1 });

    // Notify employer
    const tmpl2 = emailTemplates.newApplicationAlert(job.employer.name, applicant.name, job.title);
    sendEmail({ to: job.employer.email, ...tmpl2 });

    // In-app notification to employer
    await User.findByIdAndUpdate(job.employer._id, {
      $push: { notifications: { message: `${applicant.name} applied for "${job.title}"`, type: 'info' } },
    });

    res.status(201).json({ success: true, application });
  } catch (err) {
    if (err.code === 11000)
      return res.status(400).json({ success: false, message: 'Already applied to this job' });
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get my applications (seeker)
// @route GET /api/applications/my
exports.getMyApplications = async (req, res) => {
  try {
    const apps = await Application.find({ applicant: req.user._id })
      .populate('job', 'title location jobType salary employer status')
      .populate({ path: 'job', populate: { path: 'employer', select: 'name employerProfile.companyName employerProfile.companyLogo' } })
      .sort('-createdAt');
    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get applications for employer's job
// @route GET /api/applications/job/:jobId
exports.getJobApplications = async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    const apps = await Application.find({ job: req.params.jobId })
      .populate('applicant', 'name email avatar seekerProfile')
      .sort('-createdAt');
    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Update application status
// @route PUT /api/applications/:id/status
exports.updateStatus = async (req, res) => {
  try {
    const { status, note } = req.body;
    const app = await Application.findById(req.params.id)
      .populate('applicant', 'name email')
      .populate('job', 'title');

    if (!app) return res.status(404).json({ success: false, message: 'Application not found' });

    if (app.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    app.status = status;
    app.employerNotes = note || app.employerNotes;
    app.statusHistory.push({ status, note });
    await app.save();

    // Email the applicant
    const tmpl = emailTemplates.applicationStatusUpdate(app.applicant.name, app.job.title, status, note);
    sendEmail({ to: app.applicant.email, ...tmpl });

    // In-app notification
    await User.findByIdAndUpdate(app.applicant._id, {
      $push: {
        notifications: {
          message: `Your application for "${app.job.title}" is now ${status}`,
          type: status === 'rejected' ? 'error' : status === 'hired' ? 'success' : 'info',
        },
      },
    });

    res.json({ success: true, application: app });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get all applications (employer dashboard)
// @route GET /api/applications/employer
exports.getEmployerApplications = async (req, res) => {
  try {
    const apps = await Application.find({ employer: req.user._id })
      .populate('applicant', 'name email avatar seekerProfile')
      .populate('job', 'title location jobType')
      .sort('-createdAt');
    res.json({ success: true, applications: apps });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
