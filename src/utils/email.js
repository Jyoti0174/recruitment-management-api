// src/utils/email.js
const nodemailer = require('nodemailer');
const logger = require('./logger');

const createTransporter = () => {
  if (!process.env.SMTP_HOST) return null;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: process.env.SMTP_PORT || 587,
    secure: false,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html }) => {
  const transporter = createTransporter();
  if (!transporter) {
    logger.warn('Email not configured. Skipping email send.');
    return;
  }
  try {
    await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to,
      subject,
      html,
    });
    logger.info(`Email sent to ${to}`);
  } catch (err) {
    logger.error('Email send failed:', err.message);
  }
};

const emailTemplates = {
  applicationSubmitted: (candidateName, internshipTitle) => ({
    subject: `Application Submitted - ${internshipTitle}`,
    html: `
      <h2>Hi ${candidateName},</h2>
      <p>Your application for <strong>${internshipTitle}</strong> has been submitted successfully.</p>
      <p>We'll notify you when there's an update.</p>
      <br/><p>Best Regards,<br/>Internship Platform Team</p>
    `,
  }),

  candidateShortlisted: (candidateName, internshipTitle) => ({
    subject: `🎉 You've been Shortlisted - ${internshipTitle}`,
    html: `
      <h2>Congratulations ${candidateName}!</h2>
      <p>You have been <strong>shortlisted</strong> for <strong>${internshipTitle}</strong>.</p>
      <p>The recruiter will reach out to you shortly.</p>
      <br/><p>Best Regards,<br/>Internship Platform Team</p>
    `,
  }),

  interviewScheduled: (candidateName, internshipTitle) => ({
    subject: `📅 Interview Scheduled - ${internshipTitle}`,
    html: `
      <h2>Hi ${candidateName},</h2>
      <p>Your interview has been <strong>scheduled</strong> for <strong>${internshipTitle}</strong>.</p>
      <p>Please check your application portal for details.</p>
      <br/><p>Best Regards,<br/>Internship Platform Team</p>
    `,
  }),
};

module.exports = { sendEmail, emailTemplates };
