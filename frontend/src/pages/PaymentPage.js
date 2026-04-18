import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, Button, Spin, message, Divider, Row, Col, Empty, Alert } from 'antd';
import { paymentAPI } from '../api/client';

const PaymentPage = () => {
    const { bookingId } = useParams();
    const [loading, setLoading] = useState(true);
    const [paying, setPaying] = useState(false);
    const [plans, setPlans] = useState([]);
    const [error, setError] = useState(null);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchPlans = async () => {
            try {
                setLoading(true);
                setError(null);
                const response = await paymentAPI.getPricingPlans();
                if (response.data && response.data.length > 0) {
                    setPlans(response.data);
                } else {
                    setError('No pricing plans available');
                }
            } catch (error) {
                console.error('Error fetching plans:', error);
                setError(error.response?.data?.message || error.message || 'Failed to load pricing plans. Please try again.');
            } finally {
                setLoading(false);
            }
        };
        fetchPlans();
    }, []);

    const handlePayment = async (planId) => {
        if (!bookingId) {
            message.error('Booking ID is missing');
            return;
        }

        setPaying(true);
        try {
            // Create order
            console.log('Creating order for bookingId:', bookingId, 'planId:', planId);
            const orderResponse = await paymentAPI.createOrder({
                bookingId: parseInt(bookingId),
                planId: parseInt(planId)
            });

            const { orderId, amount, paymentId } = orderResponse.data;
            console.log('Order created:', { orderId, amount, paymentId });

            // Check if Razorpay is loaded
            if (!window.Razorpay) {
                message.error('Razorpay payment gateway is not loaded. Please refresh the page.');
                setPaying(false);
                return;
            }

            // Initialize Razorpay
            const options = {
                key: process.env.REACT_APP_RAZORPAY_KEY || 'rzp_test_SNDANj16YBHPKC',
                amount: amount,
                currency: 'INR',
                name: 'SleepCall',
                description: 'Wake-Up Call Service',
                order_id: orderId,
                handler: async (response) => {
                    try {
                        // Verify payment
                        await paymentAPI.verifyPayment({
                            razorpay_order_id: orderId,
                            razorpay_payment_id: response.razorpay_payment_id,
                            razorpay_signature: response.razorpay_signature,
                            bookingId: parseInt(bookingId),
                            paymentId
                        });

                        message.success('Payment successful! Your wake-up call is booked.');
                        navigate('/dashboard');
                    } catch (error) {
                        console.error('Payment verification error:', error);
                        message.error('Payment verification failed: ' + (error.response?.data?.message || error.message));
                    }
                },
                prefill: {
                    name: 'User',
                    email: 'user@example.com'
                }
            };

            const razorpayWindow = new window.Razorpay(options);
            razorpayWindow.open();
        } catch (error) {
            console.error('Payment error:', error);
            message.error(error.response?.data?.message || error.message || 'Payment initialization failed');
        } finally {
            setPaying(false);
        }
    };

    if (loading) {
        return (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh' }}>
                <Spin size="large" />
            </div>
        );
    }

    return (
        <div style={{ padding: '40px', maxWidth: '1000px', margin: '0 auto' }}>
            <Card className="payment-card">
                <h1 style={{ textAlign: 'center', marginBottom: '30px' }}>💳 Select Payment Plan</h1>

                {error && (
                    <Alert
                        message="Error"
                        description={error}
                        type="error"
                        showIcon
                        closable
                        style={{ marginBottom: '20px' }}
                    />
                )}

                {plans && plans.length > 0 ? (
                    <>
                        <Row gutter={[16, 16]}>
                            {plans.map((plan) => (
                                <Col xs={24} sm={12} md={8} key={plan.id}>
                                    <Card
                                        hoverable
                                        style={{
                                            border: '2px solid #e0e0e0',
                                            borderRadius: '8px',
                                            height: '100%'
                                        }}
                                        className="plan-card"
                                    >
                                        <h3 style={{ marginTop: 0, textAlign: 'center' }}>{plan.plan_name}</h3>
                                        <Divider />
                                        
                                        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
                                            <h2 style={{ color: '#667eea', margin: '10px 0' }}>₹{plan.price}</h2>
                                            <p style={{ color: '#999', fontSize: '12px' }}>
                                                {plan.number_of_calls} {plan.number_of_calls === 1 ? 'Call' : 'Calls'}
                                            </p>
                                        </div>

                                        <p style={{ color: '#666', marginBottom: '20px', fontSize: '14px', textAlign: 'center' }}>
                                            {plan.description}
                                        </p>

                                        <Button
                                            type="primary"
                                            block
                                            size="large"
                                            onClick={() => handlePayment(plan.id)}
                                            loading={paying}
                                        >
                                            Pay ₹{plan.price}
                                        </Button>
                                    </Card>
                                </Col>
                            ))}
                        </Row>

                        <Divider style={{ marginTop: '40px' }} />

                        <div style={{ textAlign: 'center', color: '#666' }}>
                            <p>🔒 All payments are secured with Razorpay</p>
                            <p>Your personal information is safe with us</p>
                        </div>
                    </>
                ) : (
                    <Empty description="No pricing plans available" />
                )}
            </Card>
        </div>
    );
};

export default PaymentPage;
