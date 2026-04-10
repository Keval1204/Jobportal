const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST,
  port: process.env.EMAIL_PORT,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    await transporter.sendMail({ from: process.env.EMAIL_FROM, to, subject, html });
    console.log(`📧 Email sent to ${to}`);
  } catch (err) {
    console.error('❌ Email error:', err.message);
  }
};

// Email templates
const emailTemplates = {
  applicationReceived: (applicantName, jobTitle, companyName) => ({
    subject: `Application Received – ${jobTitle}`,
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:auto;background:#f9fafb;border-radius:10px;overflow:hidden">
        <div style="background:#1d4ed8;padding:32px 40px">
          <h1 style="color:#fff;margin:0;font-size:24px">JobPortal</h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#111827">Hi ${applicantName} 👋</h2>
          <p style="color:#374151;line-height:1.6">Your application for <strong>${jobTitle}</strong> at <strong>${companyName}</strong> has been successfully submitted.</p>
          <p style="color:#374151;line-height:1.6">We'll notify you when the employer reviews your application. Good luck!</p>
          <div style="margin-top:32px;padding-top:20px;border-top:1px solid #e5e7eb;color:#6b7280;font-size:13px">
            <p>This is an automated email from JobPortal. Please do not reply.</p>
          </div>
        </div>
      </div>`,
  }),

  applicationStatusUpdate: (applicantName, jobTitle, status, note = '') => ({
    subject: `Application Update – ${jobTitle}`,
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:auto;background:#f9fafb;border-radius:10px;overflow:hidden">
        <div style="background:#1d4ed8;padding:32px 40px">
          <h1 style="color:#fff;margin:0;font-size:24px">JobPortal</h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#111827">Hi ${applicantName},</h2>
          <p style="color:#374151;line-height:1.6">Your application for <strong>${jobTitle}</strong> has been updated.</p>
          <div style="background:#dbeafe;border-left:4px solid #1d4ed8;padding:16px 20px;border-radius:4px;margin:20px 0">
            <p style="margin:0;color:#1e40af;font-weight:600;text-transform:capitalize">Status: ${status}</p>
          </div>
          ${note ? `<p style="color:#374151">${note}</p>` : ''}
        </div>
      </div>`,
  }),

  newApplicationAlert: (employerName, applicantName, jobTitle) => ({
    subject: `New Application for ${jobTitle}`,
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:auto;background:#f9fafb;border-radius:10px;overflow:hidden">
        <div style="background:#1d4ed8;padding:32px 40px">
          <h1 style="color:#fff;margin:0;font-size:24px">JobPortal</h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#111827">Hi ${employerName},</h2>
          <p style="color:#374151;line-height:1.6"><strong>${applicantName}</strong> has applied for your job posting: <strong>${jobTitle}</strong>.</p>
          <p style="color:#374151">Log in to your dashboard to review the application.</p>
        </div>
      </div>`,
  }),

  welcomeEmail: (name, role) => ({
    subject: 'Welcome to JobPortal! 🎉',
    html: `
      <div style="font-family:'Segoe UI',sans-serif;max-width:600px;margin:auto;background:#f9fafb;border-radius:10px;overflow:hidden">
        <div style="background:#1d4ed8;padding:32px 40px">
          <h1 style="color:#fff;margin:0;font-size:24px">JobPortal</h1>
        </div>
        <div style="padding:40px">
          <h2 style="color:#111827">Welcome, ${name}! 🎉</h2>
          <p style="color:#374151;line-height:1.6">
            Your account has been created as a <strong>${role}</strong>. 
            ${role === 'jobseeker' ? 'Start browsing thousands of jobs and apply today!' : 'Start posting jobs and find the best talent!'}
          </p>
        </div>
      </div>`,
  }),
};

module.exports = { sendEmail, emailTemplates };
