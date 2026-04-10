const Job  = require('../models/Job');
const User = require('../models/User');

// @desc  Get all jobs (with filters & search)
// @route GET /api/jobs
exports.getJobs = async (req, res) => {
  try {
    const {
      keyword, location, jobType, category, experienceLevel,
      salaryMin, salaryMax, isRemote, status = 'active',
      page = 1, limit = 10, sort = '-createdAt',
    } = req.query;

    const query = { status };

    if (keyword) query.$text = { $search: keyword };
    if (location) query.location = new RegExp(location, 'i');
    if (jobType) query.jobType = jobType;
    if (category) query.category = category;
    if (experienceLevel) query.experienceLevel = experienceLevel;
    if (isRemote !== undefined) query.isRemote = isRemote === 'true';
    if (salaryMin || salaryMax) {
      query['salary.min'] = {};
      if (salaryMin) query['salary.min'].$gte = Number(salaryMin);
      if (salaryMax) query['salary.max'] = { $lte: Number(salaryMax) };
    }

    const skip  = (Number(page) - 1) * Number(limit);
    const total = await Job.countDocuments(query);
    const jobs  = await Job.find(query)
      .populate('employer', 'name employerProfile.companyName employerProfile.companyLogo')
      .sort(sort)
      .skip(skip)
      .limit(Number(limit));

    res.json({ success: true, total, page: Number(page), pages: Math.ceil(total / Number(limit)), jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get single job
// @route GET /api/jobs/:id
exports.getJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'name email employerProfile');
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    job.views += 1;
    await job.save({ validateBeforeSave: false });

    res.json({ success: true, job });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Create job
// @route POST /api/jobs
exports.createJob = async (req, res) => {
  try {
    const job = await Job.create({ ...req.body, employer: req.user._id });
    res.status(201).json({ success: true, job });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc  Update job
// @route PUT /api/jobs/:id
exports.updateJob = async (req, res) => {
  try {
    let job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized to update this job' });

    job = await Job.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json({ success: true, job });
  } catch (err) {
    res.status(400).json({ success: false, message: err.message });
  }
};

// @desc  Delete job
// @route DELETE /api/jobs/:id
exports.deleteJob = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ success: false, message: 'Job not found' });

    if (job.employer.toString() !== req.user._id.toString() && req.user.role !== 'admin')
      return res.status(403).json({ success: false, message: 'Not authorized' });

    await job.deleteOne();
    res.json({ success: true, message: 'Job deleted' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// @desc  Get employer's own jobs
// @route GET /api/jobs/employer/myjobs
exports.getMyJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort('-createdAt');
    res.json({ success: true, jobs });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
