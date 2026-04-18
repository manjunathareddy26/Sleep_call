const nodemailer = require('nodemailer');

// Log email configuration for debugging
console.log('📧 Email Service Configuration:');
console.log('   Service:', process.env.EMAIL_SERVICE);
console.log('   User:', process.env.EMAIL_USER);
console.log('   Admin Email:', process.env.ADMIN_EMAIL);

const transporter = nodemailer.createTransport({
    service: process.env.EMAIL_SERVICE,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD
    }
});

// Test email configuration on startup
transporter.verify((error, success) => {
    if (error) {
        console.error('❌ Email Config Error:', error.message);
    } else {
        console.log('✅ Email Service Ready - SMTP verified successfully');
    }
});

const sendOTPEmail = async (email, otp) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: 'SleepCall - Email Verification OTP',
        html: `
            <h2>Welcome to SleepCall!</h2>
            <p>Your OTP for email verification is:</p>
            <h1>${otp}</h1>
            <p>This OTP will expire in 10 minutes.</p>
            <p>If you didn't request this, please ignore this email.</p>
        `
    };
    
    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Email error:', error);
        return false;
    }
};

const sendConfirmationEmail = async (email, bookingDetails) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: email,
        subject: '✅ Your SleepCall Wake-Up Booking Has Been Approved!',
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; }
                    .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; color: white; border-radius: 5px; text-align: center; }
                    .content { padding: 30px; background-color: #f9f9f9; }
                    .booking-details { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #52c41a; }
                    .btn { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 12px 30px; text-align: center; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0; }
                    .footer { text-align: center; color: #999; font-size: 12px; padding: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>🎉 Booking Approved!</h1>
                        <p>Your wake-up call has been confirmed by our admin team.</p>
                    </div>
                    
                    <div class="content">
                        <h2>Hello ${bookingDetails.name},</h2>
                        <p>Great news! Your wake-up call booking has been approved and is ready to go!</p>
                        
                        <div class="booking-details">
                            <h3>📋 Booking Details:</h3>
                            <p><strong>📅 Date:</strong> ${bookingDetails.date}</p>
                            <p><strong>🕐 Time:</strong> ${bookingDetails.wake_up_time}</p>
                            <p><strong>⏱️ Duration:</strong> ${bookingDetails.call_duration} minutes</p>
                            <p><strong>📞 Call Style:</strong> ${bookingDetails.call_style}</p>
                            ${bookingDetails.optional_message ? `<p><strong>💬 Your Message:</strong> "${bookingDetails.optional_message}"</p>` : ''}
                        </div>
                        
                        <h3>What's Next?</h3>
                        <ul>
                            <li>Our caller will contact you on the scheduled date and time.</li>
                            <li>You'll receive a wake-up verification task to confirm you're awake.</li>
                            <li>After waking up, you can rate your experience and provide feedback.</li>
                        </ul>
                        
                        <div style="text-align: center;">
                            <p>Have questions? You can manage your booking anytime from your dashboard:</p>
                            <a href="${process.env.FRONTEND_URL || 'http://localhost:3000'}/dashboard" class="btn">
                                Visit Your Dashboard
                            </a>
                        </div>
                        
                        <div style="background: #fff3cd; padding: 15px; border-radius: 5px; margin-top: 20px; border-left: 4px solid #ffc107;">
                            <strong>💡 Tip:</strong> Make sure your phone is charged and accessible on the scheduled date to receive the wake-up call!
                        </div>
                    </div>
                    
                    <div class="footer">
                        <p>This is an automated confirmation email from SleepCall.</p>
                        <p>If you didn't request this booking, please contact us immediately at support@sleepcall.com</p>
                        <p>© 2026 SleepCall. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    };
    
    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Email error:', error);
        return false;
    }
};

const sendAdminNotificationEmail = async (adminEmail, bookingData) => {
    let emailContent = '';
    
    if (bookingData.type === 'single') {
        emailContent = `
            <h2>🔔 New Wake-Up Call Booking for Approval</h2>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
                <h3>📋 Booking Details:</h3>
                <p><strong>User Name:</strong> ${bookingData.name}</p>
                <p><strong>📧 Email:</strong> ${bookingData.user_email}</p>
                <p><strong>📱 Phone:</strong> ${bookingData.phone_number}</p>
                <p><strong>📍 Place/City:</strong> ${bookingData.place || 'Not specified'}</p>
                <p><strong>📅 Date:</strong> ${bookingData.date}</p>
                <p><strong>🕐 Time:</strong> ${bookingData.wake_up_time}</p>
                <p><strong>📞 Call Style:</strong> ${bookingData.call_style}</p>
                <p><strong>⏱️ Call Duration:</strong> ${bookingData.call_duration} minutes</p>
                <p><strong>🔂 Number of Calls:</strong> ${bookingData.repeat_calls}</p>
                <p><strong>📌 Purpose:</strong> ${bookingData.purpose || 'Not specified'}</p>
                <p><strong>💬 Message:</strong> ${bookingData.optional_message || 'None'}</p>
            </div>
            <p style="background-color: #fff3cd; padding: 10px; border-left: 4px solid #ffc107;">
                <strong>Action Required:</strong> Please review and approve this booking in the admin dashboard.
            </p>
        `;
    } else if (bookingData.type === 'corporate') {
        emailContent = `
            <h2>🏢 New Corporate Plan Request</h2>
            <div style="background-color: #f5f5f5; padding: 15px; border-radius: 5px; margin: 15px 0;">
                <h3>🏢 Company Details:</h3>
                <p><strong>Company Name:</strong> ${bookingData.company}</p>
                <p><strong>📧 Contact Email:</strong> ${bookingData.contact_email}</p>
                <p><strong>📱 Contact Phone:</strong> ${bookingData.phone_number}</p>
                <p><strong>👥 Employee Count:</strong> ${bookingData.employees}</p>
                <p><strong>🔂 Frequency:</strong> ${bookingData.frequency}</p>
                <p><strong>💬 Organization Message:</strong> ${bookingData.message || 'None'}</p>
            </div>
            <p style="background-color: #d4edda; padding: 10px; border-left: 4px solid #28a745;">
                <strong>Action Required:</strong> Please contact the company and provide a customized quote within 24 hours.
            </p>
        `;
    }
    
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: adminEmail,
        subject: `SleepCall - New ${bookingData.type === 'corporate' ? 'Corporate' : 'Booking'} Needs Approval`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; }
                    .container { max-width: 600px; margin: 0 auto; }
                </style>
            </head>
            <body>
                <div class="container">
                    ${emailContent}
                    <hr>
                    <p style="color: #666; font-size: 12px;">
                        This is an automated notification from SleepCall Admin System.
                        <br>Time: ${new Date().toLocaleString()}
                    </p>
                </div>
            </body>
            </html>
        `
    };
    
    try {
        await transporter.sendMail(mailOptions);
        return true;
    } catch (error) {
        console.error('Email error:', error);
        return false;
    }
};

const sendWakeupConfirmationAdminNotification = async (adminEmail, confirmationData) => {
    const mailOptions = {
        from: process.env.EMAIL_USER,
        to: adminEmail,
        subject: `🎉 Wake-Up Confirmation Alert - ${confirmationData.user_name}`,
        html: `
            <!DOCTYPE html>
            <html>
            <head>
                <style>
                    body { font-family: Arial, sans-serif; color: #333; }
                    .container { max-width: 600px; margin: 0 auto; }
                    .header { background: linear-gradient(135deg, #52c41a 0%, #1890ff 100%); padding: 30px; color: white; border-radius: 5px; text-align: center; }
                    .content { padding: 30px; background-color: #f9f9f9; }
                    .booking-details { background: white; padding: 20px; border-radius: 5px; margin: 20px 0; border-left: 4px solid #52c41a; }
                    .status-badge { display: inline-block; padding: 8px 16px; border-radius: 20px; font-weight: bold; margin: 10px 0; }
                    .status-success { background-color: #d4edda; color: #155724; }
                    .footer { text-align: center; color: #999; font-size: 12px; padding: 20px; }
                </style>
            </head>
            <body>
                <div class="container">
                    <div class="header">
                        <h1>✅ User Wake-Up Confirmed!</h1>
                        <p>A user has successfully confirmed their wake-up.</p>
                    </div>
                    
                    <div class="content">
                        <h2>User Confirmation Summary</h2>
                        
                        <div class="booking-details">
                            <h3>👤 User Information:</h3>
                            <p><strong>User Name:</strong> ${confirmationData.user_name}</p>
                            <p><strong>📧 Email:</strong> ${confirmationData.user_email}</p>
                            <p><strong>📱 Phone:</strong> ${confirmationData.phone_number}</p>
                            
                            <h3>📋 Wake-Up Details:</h3>
                            <p><strong>Booking ID:</strong> ${confirmationData.booking_id}</p>
                            <p><strong>📅 Date:</strong> ${confirmationData.booking_date}</p>
                            <p><strong>🕐 Time:</strong> ${confirmationData.wake_up_time}</p>
                            <p><strong>📞 Call Style:</strong> ${confirmationData.call_style}</p>
                            <p><strong>⏱️ Duration:</strong> ${confirmationData.call_duration} minutes</p>
                            ${confirmationData.optional_message ? `<p><strong>💬 Message:</strong> "${confirmationData.optional_message}"</p>` : ''}
                            
                            <h3>🎯 Confirmation Status:</h3>
                            <div class="status-badge status-success">
                                ✓ ${confirmationData.confirmation_status || 'Woke up'}
                            </div>
                            
                            ${confirmationData.rating ? `
                            <h3>⭐ User Rating:</h3>
                            <p><strong>Rating:</strong> ${confirmationData.rating}/10</p>
                            ${confirmationData.feedback ? `<p><strong>Feedback:</strong> "${confirmationData.feedback}"</p>` : ''}
                            ` : ''}
                        </div>
                        
                        <div style="background: #e6f7ff; padding: 15px; border-radius: 5px; margin-top: 20px; border-left: 4px solid #1890ff;">
                            <strong>📊 Action:</strong> User has confirmed they woke up successfully. Track their booking progress in the admin dashboard.
                        </div>
                    </div>
                    
                    <div class="footer">
                        <p>This is an automated notification from SleepCall System.</p>
                        <p>Time: ${new Date().toLocaleString()}</p>
                        <p>© 2026 SleepCall. All rights reserved.</p>
                    </div>
                </div>
            </body>
            </html>
        `
    };
    
    try {
        console.log(`📧 Attempting to send wake-up confirmation email to: ${adminEmail}`);
        const result = await transporter.sendMail(mailOptions);
        console.log('✅ Admin wake-up confirmation email sent successfully');
        console.log('   Message ID:', result.messageId);
        console.log('   Response:', result.response);
        return true;
    } catch (error) {
        console.error('❌ FAILED to send wake-up confirmation email');
        console.error('   Error:', error.message);
        console.error('   Code:', error.code);
        console.error('   To:', adminEmail);
        console.error('   Full Error:', error);
        return false;
    }
};

module.exports = {
    sendOTPEmail,
    sendConfirmationEmail,
    sendAdminNotificationEmail,
    sendWakeupConfirmationAdminNotification
};
