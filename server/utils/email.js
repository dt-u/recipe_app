const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
    },
});

const sendResetEmail = async (to, resetToken) => {
    const resetLink = `http://localhost:3000/reset-password?token=${resetToken}`;
    const mailOptions = {
        from: `"Recipe Sharing App" <${process.env.EMAIL_USER}>`,
        to: to,
        subject: 'Reset Your Password - Recipe Sharing App',
        text: `Hello,\n\nYou requested to reset your password for Recipe Sharing App. Please click the link below to proceed:\n${resetLink}\n\nThis link will expire in 1 hour. If you didn’t request this, please ignore this email.\n\nBest regards,\nRecipe Sharing Team`,
        html: `
        <h2>Reset Your Password</h2>
        <p>Hello,</p>
        <p>You requested to reset your password for <strong>Recipe Sharing App</strong>. Please click the link below to proceed:</p>
        <p><a href="${resetLink}" style="color: #1a73e8; text-decoration: none;">Reset Password</a></p>
        <p>This link will expire in 1 hour. If you didn’t request this, please ignore this email.</p>
        <p>Best regards,<br>Recipe Sharing Team</p>
        `,
    };

    try {
        await transporter.sendMail(mailOptions);
        console.log(`Email sent to ${to}`);
    } catch (err) {
        console.error('Error sending email:', err);
        throw err;
    }
};

module.exports = { sendResetEmail };