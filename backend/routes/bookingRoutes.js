const express = require('express');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const { authMiddleware } = require('../middleware/auth');
const { sendAdminNotificationEmail, sendWakeupConfirmationAdminNotification } = require('../utils/email');
const { sendWakeupConfirmationWhatsApp, sendBookingNotificationWhatsApp, isEnabled: isWhatsAppEnabled } = require('../utils/whatsapp');

const router = express.Router();

console.log('✅ WhatsApp Integration: Pipedream API');
if (isWhatsAppEnabled()) {
    console.log('   Status: Enabled (webhook configured)');
} else {
    console.log('   Status: Pending (add PIPEDREAM_WEBHOOK_URL to .env)');
}

// TEST ENDPOINT: Verify email configuration
router.get('/test/email-config', async (req, res) => {
    try {
        console.log('\n🧪 EMAIL CONFIGURATION TEST');
        console.log('================================');
        const config = {
            EMAIL_SERVICE: process.env.EMAIL_SERVICE,
            EMAIL_USER: process.env.EMAIL_USER ? '✓ Set' : '❌ NOT SET',
            EMAIL_PASSWORD: process.env.EMAIL_PASSWORD ? '✓ Set' : '❌ NOT SET',
            ADMIN_EMAIL: process.env.ADMIN_EMAIL,
            ADMIN_WHATSAPP: process.env.ADMIN_WHATSAPP ? '✓ Set' : '❌ NOT SET'
        };
        
        console.log('Configuration:', config);
        
        // Send test email
        console.log('\n📧 Sending test email...');
        const testResult = await sendWakeupConfirmationAdminNotification(
            process.env.ADMIN_EMAIL || 'admin@sleepcall.com',
            {
                booking_id: 'TEST-001',
                user_name: 'Test User',
                user_email: 'test@example.com',
                phone_number: '+91 9876543210',
                booking_date: new Date().toLocaleDateString(),
                wake_up_time: '07:00 AM',
                call_duration: 2,
                call_style: 'Soft',
                optional_message: 'Test message',
                confirmation_status: 'Woke up',
                rating: 10,
                feedback: 'Test feedback'
            }
        );
        
        if (testResult) {
            console.log('✅ TEST EMAIL SENT SUCCESSFULLY');
        } else {
            console.log('❌ TEST EMAIL FAILED - Check logs above for errors');
        }
        
        res.json({
            status: testResult ? 'SUCCESS' : 'FAILED',
            message: testResult 
                ? 'Test email sent successfully! Check your inbox.' 
                : 'Test email failed. Check server console for detailed error logs.',
            config
        });
        
    } catch (error) {
        console.error('❌ TEST ENDPOINT ERROR:', error);
        res.status(500).json({
            status: 'ERROR',
            message: error.message,
            details: error
        });
    }
});

// TEST ENDPOINT: Get environment variables (for debugging)
router.get('/test/config-check', (req, res) => {
    res.json({
        EMAIL_SERVICE: process.env.EMAIL_SERVICE || 'NOT SET',
        EMAIL_USER: process.env.EMAIL_USER ? process.env.EMAIL_USER.split('@')[0] + '@...' : 'NOT SET',
        EMAIL_PASSWORD: process.env.EMAIL_PASSWORD ? '✓ Set (hidden)' : 'NOT SET',
        ADMIN_EMAIL: process.env.ADMIN_EMAIL || 'NOT SET',
        ADMIN_WHATSAPP: process.env.ADMIN_WHATSAPP || 'NOT SET',
        NODE_ENV: process.env.NODE_ENV
    });
});

// TEST ENDPOINT: Test WhatsApp notification
router.get('/test/whatsapp', async (req, res) => {
    try {
        console.log('\n🧪 WHATSAPP (PIPEDREAM) CONFIGURATION TEST');
        console.log('============================================');
        
        const adminWhatsApp = process.env.ADMIN_WHATSAPP;
        const pipedreamWebhook = process.env.PIPEDREAM_WEBHOOK_URL;
        
        if (!adminWhatsApp) {
            return res.json({
                status: 'NOT_CONFIGURED',
                component: 'ADMIN_WHATSAPP',
                message: 'Admin phone number not configured',
                fix: 'Add ADMIN_WHATSAPP=+918464001960 to your .env file'
            });
        }
        
        console.log('📱 Admin WhatsApp Number:', adminWhatsApp);
        
        if (!pipedreamWebhook) {
            return res.json({
                status: 'NOT_CONFIGURED',
                component: 'PIPEDREAM_WEBHOOK',
                message: 'Pipedream webhook not configured',
                fix: 'Follow these steps to set up Pipedream:',
                steps: [
                    '1. Go to https://pipedream.com and sign up',
                    '2. Create a new Workflow',
                    '3. Add HTTP / Webhook trigger as source',
                    '4. Add Twilio action to send WhatsApp messages',
                    '5. Copy the webhook URL',
                    '6. Add to .env: PIPEDREAM_WEBHOOK_URL=<your-webhook-url>'
                ],
                admin_whatsapp: adminWhatsApp
            });
        }
        
        console.log('✅ Pipedream Webhook URL:', pipedreamWebhook.substring(0, 50) + '...');
        console.log('📧 Sending test WhatsApp message via Pipedream...');
        
        const testResult = await sendWakeupConfirmationWhatsApp(adminWhatsApp, {
            booking_id: 'TEST-001',
            user_name: 'Test User',
            user_email: 'test@example.com',
            phone_number: '+91 9876543210',
            booking_date: new Date().toLocaleDateString(),
            wake_up_time: '07:00 AM',
            call_duration: 2,
            call_style: 'Soft',
            optional_message: 'Test message',
            confirmation_status: 'Woke up',
            rating: 10,
            feedback: 'Test feedback'
        });
        
        if (testResult) {
            console.log('✅ TEST MESSAGE QUEUED IN PIPEDREAM');
            res.json({
                status: 'SUCCESS',
                message: 'Test WhatsApp message queued successfully via Pipedream!',
                details: {
                    admin_whatsapp: adminWhatsApp,
                    integration: 'Pipedream',
                    message_type: 'Wake-up Confirmation',
                    timestamp: new Date().toISOString()
                },
                next_steps: [
                    'Check your WhatsApp for the test message',
                    'If not received, check Pipedream dashboard for execution logs',
                    'Verify Twilio credentials are correctly set in Pipedream workflow'
                ]
            });
        } else {
            console.log('❌ FAILED TO QUEUE MESSAGE');
            res.json({
                status: 'FAILED',
                message: 'Failed to send WhatsApp message. Check server logs.',
                admin_whatsapp: adminWhatsApp,
                troubleshooting: [
                    'Check Pipedream webhook URL is correct in .env',
                    'Verify internet connection',
                    'Check Pipedream dashboard for any errors',
                    'Ensure Twilio is configured in Pipedream workflow'
                ]
            });
        }
        
    } catch (error) {
        console.error('❌ WHATSAPP TEST ERROR:', error.message);
        res.status(500).json({
            status: 'ERROR',
            message: error.message,
            hint: 'Check server logs for detailed error information'
        });
    }
});

// Create a booking (Single, Daily Plan, or Corporate)
router.post('/create', authMiddleware, async (req, res) => {
    try {
        const {
            phone_number,
            name,
            place,
            wake_up_time,
            date,
            call_duration,
            call_style,
            optional_message,
            repeat_calls,
            number_of_calls,
            booking_type,
            plan_type,
            start_date,
            total_calls,
            company_name,
            contact_email,
            contact_phone,
            employee_count,
            call_frequency,
            org_message,
            special_requirements
        } = req.body;
        
        const userId = req.user.id;
        
        // Get user details
        const [users] = await pool.query('SELECT language, purpose, place, email, name as user_name FROM users WHERE id = ?', [userId]);
        if (users.length === 0) {
            return res.status(404).json({ message: 'User not found' });
        }
        
        const user = users[0];
        
        // Update user's name and place if provided
        if (name || place) {
            await pool.query(
                'UPDATE users SET name = ?, place = ? WHERE id = ?',
                [name || user.user_name, place || user.place, userId]
            );
        }
        
        let bookingId;

        if (booking_type === 'corporate') {
            // Create Corporate Booking
            const [result] = await pool.query(
                'INSERT INTO corporate_plans (user_id, company_name, contact_email, contact_phone, employee_count, call_frequency, org_message, special_requirements, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [userId, company_name, contact_email, contact_phone || contact_phone, employee_count, call_frequency, org_message, special_requirements, 'Pending']
            );
            
            bookingId = result.insertId;
            
            // Send email notification to admin for corporate request
            console.log('📧 Sending admin notification for corporate booking...');
            await sendAdminNotificationEmail('admin@sleepcall.com', {
                name: user.user_name,
                phone_number: contact_phone,
                place: place || user.place,
                company: company_name,
                contact_email,
                employees: employee_count,
                frequency: call_frequency,
                message: org_message,
                type: 'corporate'
            });
            
            // Send WhatsApp notification to admin
            if (process.env.PIPEDREAM_WEBHOOK_URL && process.env.ADMIN_WHATSAPP) {
                await sendBookingNotificationWhatsApp(process.env.ADMIN_WHATSAPP, {
                    name: user.user_name,
                    phone_number: contact_phone,
                    place: place || user.place,
                    company: company_name,
                    contact_email,
                    employees: employee_count,
                    frequency: call_frequency,
                    message: org_message,
                    type: 'corporate'
                });
                console.log('✅ Admin WhatsApp notification sent for corporate booking ID:', bookingId);
            }
            
            res.status(201).json({
                message: 'Corporate booking request created successfully',
                bookingId: bookingId,
                type: 'corporate'
            });
        } else if (booking_type === 'daily_plan') {
            // Create Daily Discipline Plan Subscription
            const planDays = plan_type === '7days' ? 7 : 30;
            const planPrice = plan_type === '7days' ? 120 : 400;
            
            const [result] = await pool.query(
                'INSERT INTO subscriptions (user_id, plan_type, start_date, end_date, wake_up_time, call_duration, call_style, optional_message, total_calls, completed_calls, status, amount) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [
                    userId, 
                    plan_type, 
                    start_date, 
                    new Date(new Date(start_date).getTime() + planDays * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                    wake_up_time,
                    call_duration || 2,
                    call_style || 'Soft',
                    optional_message,
                    total_calls || planDays,
                    0,
                    'Active',
                    planPrice
                ]
            );
            
            bookingId = result.insertId;
            
            // Send email notification to admin
            console.log('📧 Sending admin notification for daily plan subscription...');
            await sendAdminNotificationEmail('admin@sleepcall.com', {
                name: name || user.user_name,
                phone_number: phone_number,
                place: place || user.place,
                start_date: start_date,
                wake_up_time: wake_up_time,
                call_style: call_style || 'Soft',
                call_duration: call_duration || 2,
                plan_type: plan_type,
                total_calls: total_calls || planDays,
                user_email: user.email,
                type: 'daily_plan'
            });
            
            // Send WhatsApp notification to admin
            if (process.env.PIPEDREAM_WEBHOOK_URL && process.env.ADMIN_WHATSAPP) {
                await sendBookingNotificationWhatsApp(process.env.ADMIN_WHATSAPP, {
                    name: name || user.user_name,
                    phone_number: phone_number,
                    place: place || user.place,
                    start_date: start_date,
                    wake_up_time: wake_up_time,
                    call_style: call_style || 'Soft',
                    call_duration: call_duration || 2,
                    plan_type: plan_type,
                    total_calls: total_calls || planDays,
                    user_email: user.email,
                    purpose: user.purpose,
                    type: 'daily_plan'
                });
                console.log('✅ Admin WhatsApp notification sent for daily plan subscription ID:', bookingId);
            }
            
            res.status(201).json({
                message: 'Daily plan subscription created successfully',
                bookingId: bookingId,
                type: 'daily_plan',
                amount: planPrice
            });
        } else {
            // Create Single Call Booking (default)
            const [result] = await pool.query(
                'INSERT INTO call_bookings (user_id, phone_number, wake_up_time, date, call_duration, call_style, optional_message, repeat_calls, number_of_calls) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [userId, phone_number, wake_up_time, date, call_duration || 2, call_style || 'Soft', optional_message, repeat_calls || 1, number_of_calls || 1]
            );
            
            bookingId = result.insertId;
            
            console.log('📧 Sending admin notification for new booking...');
            
            // Send notification to admin with all booking details
            await sendAdminNotificationEmail('admin@sleepcall.com', {
                name: name || user.user_name,
                phone_number: phone_number,
                place: place || user.place,
                date: date,
                wake_up_time: wake_up_time,
                call_style: call_style || 'Soft',
                repeat_calls: repeat_calls || 1,
                call_duration: call_duration || 2,
                purpose: user.purpose,
                optional_message: optional_message,
                user_email: user.email,
                type: 'single'
            });
            
            console.log('✅ Admin email notification sent for booking ID:', bookingId);
            
            // Send WhatsApp notification to admin
            if (process.env.PIPEDREAM_WEBHOOK_URL && process.env.ADMIN_WHATSAPP) {
                await sendBookingNotificationWhatsApp(process.env.ADMIN_WHATSAPP, {
                    name: name || user.user_name,
                    phone_number: phone_number,
                    place: place || user.place,
                    date: date,
                    wake_up_time: wake_up_time,
                    call_style: call_style || 'Soft',
                    repeat_calls: repeat_calls || 1,
                    call_duration: call_duration || 2,
                    purpose: user.purpose,
                    optional_message: optional_message,
                    user_email: user.email,
                    type: 'single'
                });
                console.log('✅ Admin WhatsApp notification sent for booking ID:', bookingId);
            }
            
            res.status(201).json({
                message: 'Booking created successfully',
                bookingId: bookingId,
                type: 'single'
            });
        }
    } catch (error) {
        console.error('Booking creation error:', error);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// Get user's bookings
router.get('/my-bookings', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        
        const [bookings] = await pool.query(
            'SELECT id, phone_number, wake_up_time, date, call_duration, call_style, status, rating FROM call_bookings WHERE user_id = ? ORDER BY date DESC',
            [userId]
        );
        
        res.json(bookings);
    } catch (error) {
        console.error('Get bookings error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get booking details
router.get('/:bookingId', authMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const userId = req.user.id;
        
        const [bookings] = await pool.query(
            'SELECT * FROM call_bookings WHERE id = ? AND user_id = ?',
            [bookingId, userId]
        );
        
        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        res.json(bookings[0]);
    } catch (error) {
        console.error('Get booking error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Confirm wake-up (user feedback)
router.post('/:bookingId/confirm-wakeup', authMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { confirmation_status, rating, feedback } = req.body;
        const userId = req.user.id;
        
        // Verify booking belongs to user and get full booking details
        const [bookings] = await pool.query(
            'SELECT cb.id, cb.user_id, cb.phone_number, cb.wake_up_time, cb.date, cb.call_duration, cb.call_style, cb.optional_message, u.name, u.email FROM call_bookings cb JOIN users u ON cb.user_id = u.id WHERE cb.id = ? AND cb.user_id = ?',
            [bookingId, userId]
        );
        
        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        const booking = bookings[0];
        
        // Only send admin notification if user confirmed they woke up
        if (confirmation_status === 'Woke up' || confirmation_status === 'woke up') {
            console.log(`📧 Sending admin notification for wake-up confirmation...`);
            
            const adminEmail = process.env.ADMIN_EMAIL || 'admin@sleepcall.com';
            const confirmationData = {
                booking_id: bookingId,
                user_name: booking.name,
                user_email: booking.email,
                phone_number: booking.phone_number,
                booking_date: booking.date,
                wake_up_time: booking.wake_up_time,
                call_duration: booking.call_duration,
                call_style: booking.call_style,
                optional_message: booking.optional_message,
                confirmation_status: confirmation_status,
                rating: rating || null,
                feedback: feedback || null
            };
            
            try {
                await sendWakeupConfirmationAdminNotification(adminEmail, confirmationData);
                console.log('✅ Admin email notification sent');
            } catch (emailError) {
                console.error('⚠️ Failed to send admin email:', emailError);
            }
            
            // Send WhatsApp notification via Pipedream if configured
            if (process.env.PIPEDREAM_WEBHOOK_URL && process.env.ADMIN_WHATSAPP) {
                try {
                    await sendWakeupConfirmationWhatsApp(process.env.ADMIN_WHATSAPP, confirmationData);
                    console.log('✅ Admin WhatsApp notification sent via Pipedream');
                } catch (whatsappError) {
                    console.warn('⚠️ WhatsApp notification failed:', whatsappError.message);
                }
            }
        }
        
        // Update booking
        await pool.query(
            'UPDATE call_bookings SET confirmation_status = ?, rating = ?, feedback = ? WHERE id = ?',
            [confirmation_status, rating, feedback, bookingId]
        );
        
        res.json({ 
            message: 'Confirmation recorded successfully',
            admin_notified: confirmation_status === 'Woke up' || confirmation_status === 'woke up'
        });
    } catch (error) {
        console.error('Confirm wakeup error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Cancel booking
router.post('/:bookingId/cancel', authMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const userId = req.user.id;
        
        // Check if booking belongs to user and is not already completed
        const [bookings] = await pool.query(
            'SELECT status, is_paid FROM call_bookings WHERE id = ? AND user_id = ?',
            [bookingId, userId]
        );
        
        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        const booking = bookings[0];
        
        if (booking.status === 'Completed' || booking.status === 'Cancelled') {
            return res.status(400).json({ message: 'Cannot cancel this booking' });
        }
        
        // Update booking status
        await pool.query(
            'UPDATE call_bookings SET status = ? WHERE id = ?',
            ['Cancelled', bookingId]
        );
        
        // TODO: Process refund if payment was made
        
        res.json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        console.error('Cancel booking error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get Wake-up Task for verification
router.get('/:bookingId/wakeup-task', authMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const userId = req.user.id;
        
        // Verify booking belongs to user
        const [bookings] = await pool.query(
            'SELECT id FROM call_bookings WHERE id = ? AND user_id = ?',
            [bookingId, userId]
        );
        
        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        // Generate random task
        const taskType = Math.random() > 0.5 ? 'math' : 'date';
        let task, correctAnswer;
        
        if (taskType === 'math') {
            const num1 = Math.floor(Math.random() * 20) + 1;
            const num2 = Math.floor(Math.random() * 20) + 1;
            const operators = ['+', '-', '*'];
            const operator = operators[Math.floor(Math.random() * operators.length)];
            
            task = `What is ${num1} ${operator} ${num2}?`;
            
            if (operator === '+') {
                correctAnswer = num1 + num2;
            } else if (operator === '-') {
                correctAnswer = num1 - num2;
            } else {
                correctAnswer = num1 * num2;
            }
        } else {
            const today = new Date();
            const day = today.getDate();
            const month = ['January', 'February', 'March', 'April', 'May', 'June', 
                          'July', 'August', 'September', 'October', 'November', 'December'][today.getMonth()];
            const year = today.getFullYear();
            
            task = 'What is today\'s date? (Please provide in DD/MM/YYYY format)';
            correctAnswer = (`0${day}`.slice(-2)) + '/' + (`0${today.getMonth() + 1}`.slice(-2)) + '/' + year;
        }
        
        // Store task in database for verification
        await pool.query(
            'INSERT INTO wakeup_tasks (booking_id, task_type, task_question, correct_answer, status) VALUES (?, ?, ?, ?, ?)',
            [bookingId, taskType, task, correctAnswer, 'Pending']
        );
        
        res.json({
            bookingId,
            task,
            taskType
        });
    } catch (error) {
        console.error('Get wakeup task error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Submit Wake-up Task Answer
router.post('/:bookingId/wakeup-task/verify', authMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { answer } = req.body;
        const userId = req.user.id;
        
        // Verify booking belongs to user
        const [bookings] = await pool.query(
            'SELECT id FROM call_bookings WHERE id = ? AND user_id = ?',
            [bookingId, userId]
        );
        
        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        // Get latest task for this booking
        const [tasks] = await pool.query(
            'SELECT id, correct_answer, status FROM wakeup_tasks WHERE booking_id = ? ORDER BY created_at DESC LIMIT 1',
            [bookingId]
        );
        
        if (tasks.length === 0) {
            return res.status(404).json({ message: 'No task found' });
        }
        
        const task = tasks[0];
        
        if (task.status !== 'Pending') {
            return res.status(400).json({ message: 'Task already verified' });
        }
        
        // Check if answer is correct (case-insensitive for date, numeric comparison for math)
        const isCorrect = task.correct_answer.toString().toLowerCase() === answer.toString().toLowerCase();
        
        // Update task status
        await pool.query(
            'UPDATE wakeup_tasks SET status = ?, is_correct = ? WHERE id = ?',
            [isCorrect ? 'Verified' : 'Failed', isCorrect, task.id]
        );
        
        // Update booking if all tasks are verified
        if (isCorrect) {
            await pool.query(
                'UPDATE call_bookings SET wakeup_confirmed = 1 WHERE id = ?',
                [bookingId]
            );
        }
        
        res.json({
            isCorrect,
            message: isCorrect ? 'Great! You\'ve successfully verified your wake-up.' : 'Incorrect answer. Try again!'
        });
    } catch (error) {
        console.error('Verify wakeup task error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Submit Rating and Feedback
router.post('/:bookingId/rating-feedback', authMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { rating, feedback } = req.body;
        const userId = req.user.id;
        
        // Validate rating
        if (!rating || rating < 1 || rating > 10) {
            return res.status(400).json({ message: 'Rating must be between 1 and 10' });
        }
        
        // Verify booking belongs to user and get full booking details
        const [bookings] = await pool.query(
            'SELECT cb.id, cb.user_id, cb.phone_number, cb.wake_up_time, cb.date, cb.call_duration, cb.call_style, cb.optional_message, u.name, u.email FROM call_bookings cb JOIN users u ON cb.user_id = u.id WHERE cb.id = ? AND cb.user_id = ?',
            [bookingId, userId]
        );
        
        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        // Get booking details
        const booking = bookings[0];
        
        // Update booking with rating and feedback
        await pool.query(
            'UPDATE call_bookings SET rating = ?, feedback = ?, confirmation_status = ? WHERE id = ?',
            [rating, feedback || null, 'Woke up', bookingId]
        );
        
        console.log(`✅ Rating submitted for booking ${bookingId}: ${rating}/10`);
        console.log(`📧 Sending admin notification for wake-up confirmation...`);
        
        // Send email notification to admin
        const adminEmail = process.env.ADMIN_EMAIL || 'admin@sleepcall.com';
        const confirmationData = {
            booking_id: bookingId,
            user_name: booking.name,
            user_email: booking.email,
            phone_number: booking.phone_number,
            booking_date: booking.date,
            wake_up_time: booking.wake_up_time,
            call_duration: booking.call_duration,
            call_style: booking.call_style,
            optional_message: booking.optional_message,
            confirmation_status: 'Woke up',
            rating: rating,
            feedback: feedback || null
        };
        
        try {
            await sendWakeupConfirmationAdminNotification(adminEmail, confirmationData);
            console.log('✅ Admin email notification sent');
        } catch (emailError) {
            console.error('⚠️ Failed to send admin email:', emailError);
        }
        
        // Send WhatsApp notification via Pipedream if configured
        if (process.env.PIPEDREAM_WEBHOOK_URL && process.env.ADMIN_WHATSAPP) {
            try {
                await sendWakeupConfirmationWhatsApp(process.env.ADMIN_WHATSAPP, confirmationData);
                console.log('✅ Admin WhatsApp notification sent via Pipedream');
            } catch (whatsappError) {
                console.warn('⚠️ WhatsApp notification failed:', whatsappError.message);
            }
        }
        
        res.json({
            message: 'Thank you for your feedback!',
            rating,
            feedback,
            admin_notified: true
        });
    } catch (error) {
        console.error('Submit rating error:', error);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// Get rating/feedback for a booking
router.get('/:bookingId/rating-feedback', authMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const userId = req.user.id;
        
        // Verify booking belongs to user
        const [bookings] = await pool.query(
            'SELECT rating, feedback, confirmation_status FROM call_bookings WHERE id = ? AND user_id = ?',
            [bookingId, userId]
        );
        
        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        res.json(bookings[0]);
    } catch (error) {
        console.error('Get rating error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

module.exports = router;
