const nodemailer = require('nodemailer');

// Transporter is created lazily (inside the function) so that
// process.env variables are guaranteed to be loaded by dotenv first.
const createTransporter = () =>
  nodemailer.createTransport({
    host:   process.env.EMAIL_HOST,
    port:   Number(process.env.EMAIL_PORT) || 2525,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

const sendOtpEmail = async (toEmail, otp) => {
  const transporter = createTransporter();

  const info = await transporter.sendMail({
    from:    `SurpriseEvent <${process.env.EMAIL_FROM}>`,
    to:      toEmail,
    subject: 'Your Password Reset OTP',
    html: `
      <div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;
                  padding:32px;border:1px solid #e5e7eb;border-radius:10px;">
        <h2 style="color:#111827;margin:0 0 12px;">Password Reset OTP</h2>
        <p style="color:#374151;margin:0 0 24px;">
          Use the OTP below to reset your password. It expires in <strong>10 minutes</strong>.
        </p>
        <div style="text-align:center;background:#EEF2FF;border-radius:10px;padding:24px;margin-bottom:24px;">
          <span style="font-size:40px;font-weight:bold;letter-spacing:12px;color:#4F46E5;">
            ${otp}
          </span>
        </div>
        <p style="color:#6B7280;font-size:13px;">
          If you did not request this, ignore this email. Do not share this OTP with anyone.
        </p>
      </div>
    `,
  });

  console.log('📧 OTP email sent — Mailtrap Message ID:', info.messageId);
};

module.exports = { sendOtpEmail };