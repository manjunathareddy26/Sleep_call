const axios = require('axios');

// Pipedream Webhook URL for WhatsApp notifications
// Users need to create this in their Pipedream account
const PIPEDREAM_WEBHOOK_URL = process.env.PIPEDREAM_WEBHOOK_URL;
const ADMIN_WHATSAPP = process.env.ADMIN_WHATSAPP;

console.log('📱 WhatsApp Integration: Pipedream');
if (PIPEDREAM_WEBHOOK_URL) {
    console.log('✅ Pipedream Webhook configured');
} else {
    console.log('⚠️  Pipedream webhook not configured in .env');
    console.log('   Add PIPEDREAM_WEBHOOK_URL to .env file to enable WhatsApp notifications');
}

// Send WhatsApp message for wake-up confirmation via Pipedream
const sendWakeupConfirmationWhatsApp = async (adminPhone, confirmationData) => {
    try {
        if (!PIPEDREAM_WEBHOOK_URL) {
            console.warn('⚠️  WhatsApp not configured. Skipping WhatsApp notification.');
            return false;
        }

        if (!adminPhone) {
            console.warn('⚠️  Admin WhatsApp number not provided');
            return false;
        }

        console.log(`\n📱 Sending WhatsApp notification via Pipedream`);
        console.log(`   To: ${adminPhone}`);

        const message = `🎉 *WAKE-UP CONFIRMATION ALERT*

✅ User has confirmed their wake-up!

👤 *User Details:*
Name: ${confirmationData.user_name}
Email: ${confirmationData.user_email}
Phone: ${confirmationData.phone_number}

📋 *Booking Details:*
Booking ID: #${confirmationData.booking_id}
Date: ${confirmationData.booking_date}
Time: ${confirmationData.wake_up_time}
Call Style: ${confirmationData.call_style}
Duration: ${confirmationData.call_duration} minutes
${confirmationData.optional_message ? `Message: "${confirmationData.optional_message}"` : ''}

🎯 *Status:* ${confirmationData.confirmation_status || 'Woke up'}
${confirmationData.rating ? `⭐ *Rating:* ${confirmationData.rating}/10` : ''}
${confirmationData.feedback ? `💬 *Feedback:* "${confirmationData.feedback}"` : ''}

_Sent at: ${new Date().toLocaleString()}_`;

        const payload = {
            to: adminPhone,
            message: message,
            type: 'wakeup_confirmation',
            bookingData: confirmationData,
            timestamp: new Date().toISOString()
        };

        const response = await axios.post(PIPEDREAM_WEBHOOK_URL, payload, {
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        console.log('📊 Pipedream Response:');
        console.log(`   Status: ${response.status}`);
        console.log(`   Status Text: ${response.statusText}`);
        console.log(`   Response Headers: ${JSON.stringify(response.headers)}`);
        
        if (response.data) {
            console.log(`   Response Body: ${JSON.stringify(response.data)}`);
        }

        if (response.status === 200 || response.status === 202) {
            console.log('✅ WhatsApp notification queued via Pipedream');
            console.log(`   Status: ${response.status}`);
            console.log('   Next: Check Pipedream workflow logs and Twilio configuration');
            return true;
        } else {
            console.warn('⚠️  Unexpected response from Pipedream:', response.status);
            return false;
        }

    } catch (error) {
        console.error('❌ Failed to send WhatsApp via Pipedream');
        console.error('   Error:', error.message);
        if (error.response?.status === 404) {
            console.error('   Hint: Pipedream webhook URL not found. Check PIPEDREAM_WEBHOOK_URL in .env');
        } else if (error.code === 'ECONNREFUSED') {
            console.error('   Hint: Cannot reach Pipedream. Check your internet connection.');
        }
        return false;
    }
};

// Send WhatsApp notification for new booking via Pipedream
const sendBookingNotificationWhatsApp = async (adminPhone, bookingData) => {
    try {
        if (!PIPEDREAM_WEBHOOK_URL) {
            console.warn('⚠️  WhatsApp not configured. Skipping WhatsApp notification.');
            return false;
        }

        if (!adminPhone) {
            console.warn('⚠️  Admin WhatsApp number not provided');
            return false;
        }

        console.log(`\n📱 Sending booking notification via Pipedream`);
        console.log(`   To: ${adminPhone}`);

        let message = '';

        if (bookingData.type === 'corporate') {
            message = `🏢 *NEW CORPORATE BOOKING REQUEST*

Company: ${bookingData.company}
Contact: ${bookingData.contact_email}
Phone: ${bookingData.phone_number}
Employees: ${bookingData.employees}
Frequency: ${bookingData.frequency}
Message: ${bookingData.message || 'None'}

⚠️ *Action Required:* Please review and provide quote.
_Sent at: ${new Date().toLocaleString()}_`;
        } else {
            message = `🔔 *NEW WAKE-UP BOOKING FOR APPROVAL*

👤 User: ${bookingData.name}
Email: ${bookingData.user_email}
Phone: ${bookingData.phone_number}

📋 *Booking Details:*
Date: ${bookingData.date}
Time: ${bookingData.wake_up_time}
Style: ${bookingData.call_style}
Duration: ${bookingData.call_duration}min
Repeats: ${bookingData.repeat_calls}x
Purpose: ${bookingData.purpose || 'Not specified'}

⚠️ *Action Required:* Please approve in admin dashboard.
_Sent at: ${new Date().toLocaleString()}_`;
        }

        const payload = {
            to: adminPhone,
            message: message,
            type: 'new_booking',
            bookingData: bookingData,
            timestamp: new Date().toISOString()
        };

        const response = await axios.post(PIPEDREAM_WEBHOOK_URL, payload, {
            timeout: 10000,
            headers: {
                'Content-Type': 'application/json'
            }
        });

        if (response.status === 200 || response.status === 202) {
            console.log('✅ Booking notification queued via Pipedream');
            return true;
        } else {
            console.warn('⚠️  Unexpected response from Pipedream:', response.status);
            return false;
        }

    } catch (error) {
        console.error('❌ Failed to send booking notification via Pipedream');
        console.error('   Error:', error.message);
        return false;
    }
};

module.exports = {
    sendWakeupConfirmationWhatsApp,
    sendBookingNotificationWhatsApp,
    isEnabled: () => !!PIPEDREAM_WEBHOOK_URL
};

