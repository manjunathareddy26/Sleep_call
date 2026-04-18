const express = require('express');
const jwt = require('jsonwebtoken');
const pool = require('../config/database');
const { authMiddleware } = require('../middleware/auth');
const { createOrder, verifyPayment } = require('../utils/razorpay');
const { sendConfirmationEmail } = require('../utils/email');

const router = express.Router();

// Get pricing plans
router.get('/plans', async (req, res) => {
    try {
        const [plans] = await pool.query('SELECT * FROM pricing_plans WHERE is_active = 1');
        res.json(plans);
    } catch (error) {
        console.error('Get plans error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Create payment order
router.post('/create-order', authMiddleware, async (req, res) => {
    try {
        const { bookingId, planId } = req.body;
        const userId = req.user.id;
        
        // Get booking details
        const [bookings] = await pool.query(
            'SELECT id, date, wake_up_time, call_duration, call_style FROM call_bookings WHERE id = ? AND user_id = ?',
            [bookingId, userId]
        );
        
        if (bookings.length === 0) {
            return res.status(404).json({ message: 'Booking not found' });
        }
        
        // Get plan details
        const [plans] = await pool.query('SELECT id, price FROM pricing_plans WHERE id = ?', [planId]);
        
        if (plans.length === 0) {
            return res.status(404).json({ message: 'Plan not found' });
        }
        
        const amount = plans[0].price;
        
        try {
            // Create Razorpay order
            const razorpayOrder = await createOrder(amount, bookingId);
            
            // Save payment record
            const [paymentResult] = await pool.query(
                'INSERT INTO payments (user_id, call_booking_id, amount, razorpay_order_id, payment_status) VALUES (?, ?, ?, ?, ?)',
                [userId, bookingId, amount, razorpayOrder.id, 'Pending']
            );
            
            res.json({
                orderId: razorpayOrder.id,
                amount: razorpayOrder.amount,
                currency: razorpayOrder.currency,
                paymentId: paymentResult.insertId
            });
        } catch (razorpayError) {
            console.error('Razorpay order creation error:', razorpayError);
            return res.status(500).json({ message: 'Failed to create payment order. Please check your Razorpay configuration.' });
        }
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Verify payment
router.post('/verify', authMiddleware, async (req, res) => {
    try {
        const {
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature,
            bookingId,
            paymentId
        } = req.body;
        const userId = req.user.id;
        
        // Verify payment signature
        const isValid = verifyPayment(razorpay_order_id, razorpay_payment_id, razorpay_signature);
        
        if (!isValid) {
            return res.status(400).json({ message: 'Payment verification failed' });
        }
        
        // Update payment as completed
        await pool.query(
            'UPDATE payments SET payment_status = ?, razorpay_payment_id = ?, razorpay_signature = ? WHERE id = ? AND user_id = ?',
            ['Completed', razorpay_payment_id, razorpay_signature, paymentId, userId]
        );
        
        // Update booking as paid
        await pool.query(
            'UPDATE call_bookings SET is_paid = 1 WHERE id = ? AND user_id = ?',
            [bookingId, userId]
        );
        
        // Get booking details for confirmation email
        const [bookings] = await pool.query(
            'SELECT cb.wake_up_time, cb.date, cb.call_duration, cb.call_style, u.email FROM call_bookings cb JOIN users u ON cb.user_id = u.id WHERE cb.id = ?',
            [bookingId]
        );
        
        if (bookings.length > 0) {
            const booking = bookings[0];
            await sendConfirmationEmail(booking.email, {
                date: booking.date,
                wake_up_time: booking.wake_up_time,
                call_duration: booking.call_duration,
                call_style: booking.call_style
            });
        }
        
        res.json({ message: 'Payment verified successfully' });
    } catch (error) {
        console.error('Verify payment error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

// Get user subscriptions
router.get('/subscriptions', authMiddleware, async (req, res) => {
    try {
        const userId = req.user.id;
        
        const [subscriptions] = await pool.query(
            'SELECT * FROM subscriptions WHERE user_id = ? AND is_active = 1',
            [userId]
        );
        
        res.json(subscriptions);
    } catch (error) {
        console.error('Get subscriptions error:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});

module.exports = router;
