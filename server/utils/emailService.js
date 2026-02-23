const sendEmail = require('./sendEmail');

const sendResetCode = async (email, resetCode) => {
  try {
    await sendEmail({
      to: email,
      subject: 'Password Reset Code',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2>Password Reset Code</h2>
          <p>You have requested to reset your password. Here is your reset code:</p>
          <div style="background-color: #f4f4f4; padding: 15px; border-radius: 5px; margin: 20px 0; text-align: center;">
            <h1 style="color: #333; letter-spacing: 5px;">${resetCode}</h1>
          </div>
          <p>This code will expire in 15 minutes.</p>
          <p>If you didn't request this reset, please ignore this email or contact support if you have concerns.</p>
          <p>Best regards,<br>Hotel Booking Team</p>
        </div>
      `
    });
    return true;
  } catch (error) {
    console.error('Email sending error:', error);
    return false;
  }
};

module.exports = {
  sendResetCode
};
