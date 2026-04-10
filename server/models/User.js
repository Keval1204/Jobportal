const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name:  { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6, select: false },
  role: { type: String, enum: ['jobseeker', 'employer', 'admin'], default: 'jobseeker' },
  avatar: { type: String, default: '' },

  // Job Seeker fields
  seekerProfile: {
    headline:   { type: String, default: '' },
    bio:        { type: String, default: '' },
    skills:     [{ type: String }],
    experience: { type: String, default: '' },
    education:  { type: String, default: '' },
    location:   { type: String, default: '' },
    phone:      { type: String, default: '' },
    resume:     { type: String, default: '' },   // Cloudinary URL
    resumeName: { type: String, default: '' },
    linkedin:   { type: String, default: '' },
    portfolio:  { type: String, default: '' },
  },

  // Employer fields
  employerProfile: {
    companyName:    { type: String, default: '' },
    companyLogo:    { type: String, default: '' },
    industry:       { type: String, default: '' },
    companySize:    { type: String, default: '' },
    website:        { type: String, default: '' },
    description:    { type: String, default: '' },
    location:       { type: String, default: '' },
    phone:          { type: String, default: '' },
    founded:        { type: String, default: '' },
  },

  isActive:   { type: Boolean, default: true },
  isVerified: { type: Boolean, default: false },
  notifications: [{
    message:   String,
    type:      { type: String, enum: ['info', 'success', 'warning', 'error'], default: 'info' },
    read:      { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now },
  }],
  lastSeen:   { type: Date, default: Date.now },
}, { timestamps: true });

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.matchPassword = async function (entered) {
  return await bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
