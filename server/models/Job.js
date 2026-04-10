const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },

  title:       { type: String, required: true, trim: true },
  description: { type: String, required: true },
  requirements:    [{ type: String }],
  responsibilities:[{ type: String }],

  location:    { type: String, required: true },
  isRemote:    { type: Boolean, default: false },

  jobType: {
    type: String,
    enum: ['Full-time', 'Part-time', 'Contract', 'Internship', 'Freelance'],
    required: true,
  },

  category: {
    type: String,
    enum: ['Technology', 'Marketing', 'Finance', 'Healthcare', 'Education',
           'Design', 'Sales', 'HR', 'Operations', 'Legal', 'Other'],
    required: true,
  },

  experienceLevel: {
    type: String,
    enum: ['Entry Level', 'Mid Level', 'Senior Level', 'Executive'],
    default: 'Entry Level',
  },

  salary: {
    min:      { type: Number, default: 0 },
    max:      { type: Number, default: 0 },
    currency: { type: String, default: 'USD' },
    period:   { type: String, enum: ['hourly', 'monthly', 'yearly'], default: 'yearly' },
  },

  skills: [{ type: String }],
  deadline: { type: Date },

  status: {
    type: String,
    enum: ['active', 'closed', 'draft'],
    default: 'active',
  },

  applicantsCount: { type: Number, default: 0 },
  views:           { type: Number, default: 0 },
  isFeatured:      { type: Boolean, default: false },
}, { timestamps: true });

jobSchema.index({ title: 'text', description: 'text', skills: 'text' });

module.exports = mongoose.model('Job', jobSchema);
