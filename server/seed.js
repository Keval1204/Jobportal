// Run: node seed.js
const mongoose = require('mongoose');
const dotenv   = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Job  = require('./models/Job');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/jobportal');
  console.log('Connected to MongoDB...');

  // Clear existing data
  await User.deleteMany({});
  await Job.deleteMany({});
  console.log('Cleared existing data...');

  // Create users
  const admin = await User.create({
    name: 'Admin User', email: 'admin@demo.com', password: 'admin123', role: 'admin',
  });

  const employer = await User.create({
    name: 'TechCorp HR', email: 'employer@demo.com', password: 'employer123', role: 'employer',
    employerProfile: {
      companyName: 'TechCorp Solutions',
      industry: 'Technology',
      companySize: '100-500',
      website: 'https://techcorp.com',
      description: 'A leading software development company specializing in cloud solutions.',
      location: 'San Francisco, CA',
    },
  });

  const seeker = await User.create({
    name: 'Jane Developer', email: 'seeker@demo.com', password: 'seeker123', role: 'jobseeker',
    seekerProfile: {
      headline: 'Full Stack Developer',
      bio: 'Passionate developer with 3 years of experience building web applications.',
      skills: ['React', 'Node.js', 'MongoDB', 'TypeScript'],
      location: 'New York, NY',
      experience: '3 years of full-stack development experience',
      education: 'B.S. Computer Science, NYU',
    },
  });

  // Create sample jobs
  const jobsData = [
    {
      title: 'Senior React Developer',
      description: 'We are looking for an experienced React Developer to join our frontend team. You will be responsible for building and maintaining high-quality web applications for our enterprise clients.',
      requirements: ['3+ years React experience', 'TypeScript proficiency', 'RESTful API integration', 'Git version control'],
      responsibilities: ['Build reusable React components', 'Collaborate with design team', 'Code reviews', 'Performance optimization'],
      location: 'San Francisco, CA',
      jobType: 'Full-time',
      category: 'Technology',
      experienceLevel: 'Senior Level',
      salary: { min: 120000, max: 160000, currency: 'USD', period: 'yearly' },
      skills: ['React', 'TypeScript', 'Redux', 'CSS', 'REST APIs'],
      isRemote: true, status: 'active', isFeatured: true,
      employer: employer._id,
    },
    {
      title: 'Product Marketing Manager',
      description: 'Lead our product marketing efforts to drive awareness and adoption of our SaaS platform. You will work closely with product and sales teams to craft compelling messaging.',
      requirements: ['5+ years marketing experience', 'SaaS background preferred', 'Excellent communication', 'Data-driven mindset'],
      responsibilities: ['Develop go-to-market strategies', 'Create product content', 'Manage campaigns', 'Work with sales enablement'],
      location: 'Austin, TX',
      jobType: 'Full-time',
      category: 'Marketing',
      experienceLevel: 'Mid Level',
      salary: { min: 90000, max: 120000, currency: 'USD', period: 'yearly' },
      skills: ['Marketing Strategy', 'Content Marketing', 'SEO', 'Analytics'],
      isRemote: false, status: 'active',
      employer: employer._id,
    },
    {
      title: 'UX/UI Designer',
      description: 'Create beautiful, intuitive interfaces for our web and mobile applications. You will work in an agile environment collaborating with developers and product managers.',
      requirements: ['Portfolio required', 'Figma expertise', '2+ years UX experience', 'Understanding of design systems'],
      responsibilities: ['Design wireframes and prototypes', 'Conduct user research', 'Create design systems', 'Collaborate with engineers'],
      location: 'Remote',
      jobType: 'Full-time',
      category: 'Design',
      experienceLevel: 'Mid Level',
      salary: { min: 80000, max: 110000, currency: 'USD', period: 'yearly' },
      skills: ['Figma', 'Adobe XD', 'User Research', 'Prototyping', 'Design Systems'],
      isRemote: true, status: 'active',
      employer: employer._id,
    },
    {
      title: 'Node.js Backend Engineer',
      description: 'Build scalable backend services and APIs for our growing platform. You will architect and implement microservices using Node.js and cloud technologies.',
      requirements: ['4+ years Node.js experience', 'MongoDB/PostgreSQL', 'Docker knowledge', 'AWS experience'],
      responsibilities: ['Design REST APIs', 'Build microservices', 'Database optimization', 'Security implementation'],
      location: 'New York, NY',
      jobType: 'Contract',
      category: 'Technology',
      experienceLevel: 'Senior Level',
      salary: { min: 100000, max: 140000, currency: 'USD', period: 'yearly' },
      skills: ['Node.js', 'Express', 'MongoDB', 'Docker', 'AWS'],
      isRemote: true, status: 'active',
      employer: employer._id,
    },
    {
      title: 'Data Analyst Intern',
      description: 'Join our data team and gain hands-on experience with real-world business analytics. You will help build dashboards and analyze user behavior.',
      requirements: ['Pursuing CS/Stats degree', 'SQL knowledge', 'Excel proficiency', 'Curiosity and willingness to learn'],
      responsibilities: ['Analyze datasets', 'Build dashboards', 'Present findings', 'Support senior analysts'],
      location: 'Chicago, IL',
      jobType: 'Internship',
      category: 'Finance',
      experienceLevel: 'Entry Level',
      salary: { min: 25000, max: 35000, currency: 'USD', period: 'yearly' },
      skills: ['SQL', 'Excel', 'Tableau', 'Python basics'],
      isRemote: false, status: 'active',
      employer: employer._id,
    },
    {
      title: 'DevOps Engineer',
      description: 'Lead our infrastructure automation and CI/CD pipeline initiatives. You will work closely with engineering teams to improve deployment velocity and system reliability.',
      requirements: ['3+ years DevOps experience', 'Kubernetes expertise', 'CI/CD pipelines', 'Infrastructure as Code'],
      responsibilities: ['Manage Kubernetes clusters', 'Build CI/CD pipelines', 'Monitor system health', 'Incident response'],
      location: 'Seattle, WA',
      jobType: 'Full-time',
      category: 'Technology',
      experienceLevel: 'Senior Level',
      salary: { min: 130000, max: 170000, currency: 'USD', period: 'yearly' },
      skills: ['Kubernetes', 'Docker', 'Terraform', 'AWS', 'CI/CD'],
      isRemote: true, status: 'active',
      employer: employer._id,
    },
  ];

  await Job.insertMany(jobsData);

  console.log('✅ Seed complete!');
  console.log('📧 Demo accounts:');
  console.log('  Admin:     admin@demo.com    / admin123');
  console.log('  Employer:  employer@demo.com / employer123');
  console.log('  Seeker:    seeker@demo.com   / seeker123');
  process.exit(0);
};

seed().catch(err => { console.error(err); process.exit(1); });
