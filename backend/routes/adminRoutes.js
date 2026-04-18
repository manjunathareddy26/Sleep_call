const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const pool = require('../config/database');
const { adminMiddleware } = require('../middleware/auth');
const { sendAdminNotificationEmail, sendConfirmationEmail } = require('../utils/email');

const router = express.Router();

// Admin Login
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        
        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        console.log('Admin login attempt:', { email });
        
        const [callers] = await pool.query('SELECT id, password, is_admin FROM callers WHERE email = ?', [email]);
        
        console.log('Callers found:', callers.length);
        
        if (callers.length === 0) {
            return res.status(400).json({ message: 'Invalid credentials - user not found' });
        }
        
        const caller = callers[0];
        
        console.log('Caller found, is_admin:', caller.is_admin);
        
        if (!caller.is_admin) {
            return res.status(403).json({ message: 'Not authorized as admin' });
        }
        
        const passwordMatch = await bcrypt.compare(password, caller.password);
        console.log('Password match:', passwordMatch);
        
        if (!passwordMatch) {
            return res.status(400).json({ message: 'Invalid credentials - wrong password' });
        }
        
        // Generate JWT token
        const token = jwt.sign(
            { id: caller.id, email, is_admin: true },
            process.env.JWT_SECRET || 'your-secret-key',
            { expiresIn: '24h' }
        );
        
        res.json({ 
            message: 'Admin login successful', 
            token,
            userId: caller.id
        });
    } catch (error) {
        console.error('Admin login error:', error);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// Get today's calls
router.get('/today-calls', adminMiddleware, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        const [calls] = await pool.query(`
            SELECT 
                cb.id,
                cb.wake_up_time,
                cb.call_style,
                cb.status,
                u.name,
                u.phone
            FROM call_bookings cb
            JOIN users u ON cb.user_id = u.id
            WHERE cb.date = ? AND cb.is_paid = 1
            ORDER BY cb.wake_up_time ASC
        `, [today]);
        
        res.json(calls);
    } catch (error) {
        console.error('Get today calls error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get pending bookings (awaiting approval)
router.get('/pending-bookings', adminMiddleware, async (req, res) => {
    try {
        const [bookings] = await pool.query(`
            SELECT 
                cb.id,
                cb.date,
                cb.wake_up_time,
                cb.call_style,
                u.name,
                u.email,
                u.phone,
                u.purpose,
                u.language,
                cb.optional_message
            FROM call_bookings cb
            JOIN users u ON cb.user_id = u.id
            WHERE cb.admin_approved = 0 AND cb.is_paid = 1
            ORDER BY cb.created_at ASC
        `);
        
        res.json(bookings);
    } catch (error) {
        console.error('Get pending bookings error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Approve booking
router.post('/approve-booking/:bookingId', adminMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        
        // Get booking and user details
        const [bookings] = await pool.query(`
            SELECT cb.id, cb.date, cb.wake_up_time, cb.call_style, cb.call_duration, cb.optional_message,
                   u.name, u.email
            FROM call_bookings cb
            JOIN users u ON cb.user_id = u.id
            WHERE cb.id = ?
        `, [bookingId]);
        
        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        const booking = bookings[0];
        
        // Update booking approval status
        await pool.query(
            'UPDATE call_bookings SET admin_approved = 1 WHERE id = ?',
            [bookingId]
        );
        
        console.log('✅ Booking approved - ID:', bookingId);
        
        // Send confirmation email to user
        const emailSent = await sendConfirmationEmail(booking.email, {
            name: booking.name,
            date: booking.date,
            wake_up_time: booking.wake_up_time,
            call_style: booking.call_style,
            call_duration: booking.call_duration,
            optional_message: booking.optional_message
        });
        
        if (emailSent) {
            console.log('📧 Confirmation email sent to:', booking.email);
        } else {
            console.warn('⚠️ Failed to send confirmation email to:', booking.email);
        }
        
        res.json({ 
            message: 'Booking approved successfully and confirmation email sent to user',
            emailSent 
        });
    } catch (error) {
        console.error('Approve booking error:', error);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// Mark call as completed
router.post('/call-completed/:bookingId', adminMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const { callDuration } = req.body;
        const callerId = req.user.id;
        
        // Update booking status
        await pool.query(
            'UPDATE call_bookings SET status = ? WHERE id = ?',
            ['Completed', bookingId]
        );
        
        // Create call log
        await pool.query(`
            INSERT INTO call_logs (booking_id, caller_id, call_start_time, call_duration, call_status)
            VALUES (?, ?, NOW(), ?, ?)
        `, [bookingId, callerId, callDuration || 0, 'Completed']);
        
        res.json({ message: 'Call marked as completed' });
    } catch (error) {
        console.error('Mark call completed error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Mark call as failed
router.post('/call-failed/:bookingId', adminMiddleware, async (req, res) => {
    try {
        const { bookingId } = req.params;
        const callerId = req.user.id;
        
        // Update booking status
        await pool.query(
            'UPDATE call_bookings SET status = ? WHERE id = ?',
            ['Failed', bookingId]
        );
        
        // Create call log
        await pool.query(`
            INSERT INTO call_logs (booking_id, caller_id, call_status)
            VALUES (?, ?, ?)
        `, [bookingId, callerId, 'Failed']);
        
        res.json({ message: 'Call marked as failed' });
    } catch (error) {
        console.error('Mark call failed error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get dashboard stats
router.get('/dashboard-stats', adminMiddleware, async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        
        // Today's stats
        const [todayStats] = await pool.query(`
            SELECT 
                COUNT(*) as total_calls,
                SUM(CASE WHEN status = 'Completed' THEN 1 ELSE 0 END) as completed_calls,
                SUM(CASE WHEN status = 'Failed' THEN 1 ELSE 0 END) as failed_calls,
                COALESCE(SUM(CASE WHEN status = 'Completed' THEN (SELECT amount FROM payments p WHERE p.call_booking_id = call_bookings.id) ELSE 0 END), 0) as today_revenue
            FROM call_bookings
            WHERE date = ?
        `, [today]);
        
        // Weekly stats
        const [weeklyStats] = await pool.query(`
            SELECT 
                COUNT(*) as weekly_calls,
                COALESCE(SUM(CASE WHEN status = 'Completed' THEN (SELECT amount FROM payments p WHERE p.call_booking_id = call_bookings.id) ELSE 0 END), 0) as weekly_revenue
            FROM call_bookings
            WHERE date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
        `);
        
        // Monthly stats
        const [monthlyStats] = await pool.query(`
            SELECT 
                COUNT(*) as monthly_calls,
                COALESCE(SUM(CASE WHEN status = 'Completed' THEN (SELECT amount FROM payments p WHERE p.call_booking_id = call_bookings.id) ELSE 0 END), 0) as monthly_revenue
            FROM call_bookings
            WHERE MONTH(date) = MONTH(CURDATE()) AND YEAR(date) = YEAR(CURDATE())
        `);
        
        // Total users
        const [userStats] = await pool.query('SELECT COUNT(*) as total_users FROM users');
        
        res.json({
            today: todayStats[0],
            weekly: weeklyStats[0],
            monthly: monthlyStats[0],
            users: userStats[0]
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get call logs
router.get('/call-logs', adminMiddleware, async (req, res) => {
    try {
        const [logs] = await pool.query(`
            SELECT 
                cl.id,
                cl.call_start_time,
                cl.call_duration,
                cl.call_status,
                u.name,
                u.phone
            FROM call_logs cl
            JOIN call_bookings cb ON cl.booking_id = cb.id
            JOIN users u ON cb.user_id = u.id
            ORDER BY cl.call_start_time DESC
            LIMIT 100
        `);
        
        res.json(logs);
    } catch (error) {
        console.error('Get call logs error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get Corporate Plans
router.get('/corporate-plans', adminMiddleware, async (req, res) => {
    try {
        console.log('Fetching corporate plans...');
        const [plans] = await pool.query(`
            SELECT 
                id,
                company_name,
                company_email,
                monthly_calls,
                monthly_price,
                contact_person,
                contact_phone,
                contract_start_date,
                contract_end_date,
                is_active,
                created_at
            FROM corporate_plans
            ORDER BY created_at DESC
        `);
        
        console.log('Corporate plans found:', plans.length);
        res.json(plans || []);
    } catch (error) {
        console.error('Get corporate plans error:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// Update Corporate Plan Status
router.post('/corporate-plans/:planId/status', adminMiddleware, async (req, res) => {
    try {
        const { planId } = req.params;
        const { status } = req.body; // 'Approved', 'Rejected', 'Active'
        
        await pool.query(
            'UPDATE corporate_plans SET status = ? WHERE id = ?',
            [status, planId]
        );
        
        res.json({ message: 'Corporate plan status updated successfully' });
    } catch (error) {
        console.error('Update corporate plan error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get Daily Plans (Subscriptions)
router.get('/daily-plans', adminMiddleware, async (req, res) => {
    try {
        console.log('Fetching daily plans...');
        const [plans] = await pool.query(`
            SELECT 
                s.id,
                s.plan_type,
                s.start_date,
                s.end_date,
                s.number_of_calls,
                s.calls_remaining,
                s.price,
                s.is_active,
                u.name,
                u.email,
                u.phone
            FROM subscriptions s
            LEFT JOIN users u ON s.user_id = u.id
            ORDER BY s.start_date DESC
        `);
        
        console.log('Daily plans found:', plans.length);
        res.json(plans || []);
    } catch (error) {
        console.error('Get daily plans error:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

// Mark Daily Plan Call as Completed
router.post('/daily-plans/:planId/complete-call', adminMiddleware, async (req, res) => {
    try {
        const { planId } = req.params;
        
        // Get current plan
        const [plans] = await pool.query(
            'SELECT completed_calls, total_calls FROM subscriptions WHERE id = ?',
            [planId]
        );
        
        if (plans.length === 0) {
            return res.status(404).json({ message: 'Plan not found' });
        }
        
        const plan = plans[0];
        const newCompletedCalls = plan.completed_calls + 1;
        const newStatus = newCompletedCalls >= plan.total_calls ? 'Completed' : 'Active';
        
        // Update plan
        await pool.query(
            'UPDATE subscriptions SET completed_calls = ?, status = ? WHERE id = ?',
            [newCompletedCalls, newStatus, planId]
        );
        
        res.json({ message: 'Daily plan call marked as completed' });
    } catch (error) {
        console.error('Mark daily plan call error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get Revenue Statistics
router.get('/revenue-stats', adminMiddleware, async (req, res) => {
    try {
        console.log('Fetching revenue stats...');
        
        // Today's revenue
        const today = new Date().toISOString().split('T')[0];
        const [todayRevenue] = await pool.query(`
           SELECT COALESCE(SUM(amount), 0) as total FROM payments
            WHERE DATE(created_at) = ? AND payment_status = 'Completed'
        `, [today]);
        
        // Weekly revenue
        const [weeklyRevenue] = await pool.query(`
            SELECT COALESCE(SUM(amount), 0) as total FROM payments
            WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY) AND payment_status = 'Completed'
        `);
        
        // Monthly revenue
        const [monthlyRevenue] = await pool.query(`
            SELECT COALESCE(SUM(amount), 0) as total FROM payments
            WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE()) AND payment_status = 'Completed'
        `);
        
        // Subscription revenue
        const [subRevenue] = await pool.query(`
            SELECT COALESCE(SUM(price), 0) as total FROM subscriptions
            WHERE is_active = 1
        `);
        
        console.log('Revenue stats:', {
            today: todayRevenue[0]?.total || 0,
            weekly: weeklyRevenue[0]?.total || 0,
            monthly: monthlyRevenue[0]?.total || 0,
            dailyPlan: subRevenue[0]?.total || 0
        });
        
        res.json({
            today: todayRevenue[0]?.total || 0,
            weekly: weeklyRevenue[0]?.total || 0,
            monthly: monthlyRevenue[0]?.total || 0,
            dailyPlan: subRevenue[0]?.total || 0
        });
    } catch (error) {
        console.error('Get revenue stats error:', error.message);
        res.status(500).json({ message: 'Internal server error', error: error.message });
    }
});

module.exports = router;
