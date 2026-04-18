import React, { useState, useEffect } from 'react';
import { Card, Button, Form, Input, Rate, Spin, message, Modal, Steps, Tag, Divider, Row, Col } from 'antd';
import { CheckCircleOutlined, SmileOutlined, MessageOutlined, HeartOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingAPI } from '../api/client';
import './WakeupConfirmation.css';

const WakeupConfirmation = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(null);
    const [currentStep, setCurrentStep] = useState(0);
    const [ratingSubmitted, setRatingSubmitted] = useState(false);
    const [taskVerified, setTaskVerified] = useState(false);
    const [wakeupTask, setWakeupTask] = useState(null);
    const [taskLoading, setTaskLoading] = useState(false);

    useEffect(() => {
        fetchBookingDetails();
    }, [bookingId]);

    const fetchBookingDetails = async () => {
        try {
            const response = await bookingAPI.getBookingDetails(bookingId);
            setBooking(response.data);
            setLoading(false);
            
            // Try to load existing rating
            if (response.data.rating) {
                setRatingSubmitted(true);
                setCurrentStep(3);
                form.setFieldsValue({
                    rating: response.data.rating,
                    feedback: response.data.feedback
                });
            }
        } catch (error) {
            message.error('Failed to load booking details');
            setLoading(false);
        }
    };

    const handleGetWakeupTask = async () => {
        setTaskLoading(true);
        try {
            const response = await bookingAPI.getWakeupTask(bookingId);
            setWakeupTask(response.data);
            setCurrentStep(1);
            message.info('Please answer the question to verify you woke up!');
        } catch (error) {
            message.error('Failed to load wake-up task');
        } finally {
            setTaskLoading(false);
        }
    };

    const handleVerifyTask = async (answer) => {
        try {
            const response = await bookingAPI.verifyWakeupTask(bookingId, answer);
            if (response.data.isCorrect) {
                setTaskVerified(true);
                setCurrentStep(2);
                message.success('Great! You proved you woke up! Now please rate your experience.');
            } else {
                message.error('Incorrect answer. Please try again.');
            }
        } catch (error) {
            message.error('Failed to verify wake-up task');
        }
    };

    const handleSubmitRating = async (values) => {
        try {
            const response = await bookingAPI.submitRatingFeedback(
                bookingId,
                values.rating,
                values.feedback
            );
            message.success('Thank you for your feedback! Your rating has been submitted.');
            setRatingSubmitted(true);
            setCurrentStep(3);
        } catch (error) {
            message.error('Failed to submit rating');
        }
    };

    if (loading) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <Spin size="large" tip="Loading booking details..." />
            </div>
        );
    }

    if (!booking) {
        return (
            <div style={{ textAlign: 'center', padding: '50px' }}>
                <message>Booking not found</message>
            </div>
        );
    }

    return (
        <div className="wakeup-confirmation-container">
            <Card 
                className="wakeup-card"
                title={<h2>✅ Wake-Up Call Confirmation</h2>}
                style={{ maxWidth: '800px', margin: '0 auto' }}
            >
                <Steps
                    current={currentStep}
                    items={[
                        { title: 'Start Verification', status: currentStep >= 0 ? 'finish' : 'wait' },
                        { title: 'Answer Task', status: currentStep >= 1 ? (taskVerified ? 'finish' : 'process') : 'wait' },
                        { title: 'Rate Experience', status: currentStep >= 2 ? 'process' : 'wait' },
                        { title: 'Complete', status: currentStep >= 3 ? 'finish' : 'wait' }
                    ]}
                    style={{ marginBottom: '30px' }}
                />

                <Divider />

                {/* Booking Summary */}
                <Card type="inner" style={{ marginBottom: '20px', backgroundColor: '#f0f2f5' }}>
                    <h3>📋 Your Booking Details</h3>
                    <Row gutter={16}>
                        <Col xs={24} sm={12}>
                            <p><strong>📅 Date:</strong> {booking.date}</p>
                            <p><strong>🕐 Time:</strong> {booking.wake_up_time}</p>
                        </Col>
                        <Col xs={24} sm={12}>
                            <p><strong>📞 Style:</strong> {booking.call_style}</p>
                            <p><strong>⏱️ Duration:</strong> {booking.call_duration} minutes</p>
                        </Col>
                    </Row>
                </Card>

                {/* Step 0: Initial Verification */}
                {currentStep === 0 && (
                    <div className="step-content">
                        <h3>🔔 Wake-Up Verification</h3>
                        <p>We need to verify that you actually woke up! Click the button below to start.</p>
                        <Button 
                            type="primary" 
                            size="large" 
                            onClick={handleGetWakeupTask}
                            loading={taskLoading}
                            style={{ marginTop: '20px' }}
                        >
                            {taskLoading ? 'Loading...' : 'Start Verification'}
                        </Button>
                    </div>
                )}

                {/* Step 1: Answer Task */}
                {currentStep === 1 && wakeupTask && !taskVerified && (
                    <div className="step-content">
                        <h3>❓ Answer the Question</h3>
                        <Card type="inner" style={{ backgroundColor: '#e6f7ff', marginBottom: '20px' }}>
                            <h4>{wakeupTask.task}</h4>
                        </Card>
                        <Form
                            layout="vertical"
                            onFinish={(values) => handleVerifyTask(values.taskAnswer)}
                        >
                            <Form.Item
                                label="Your Answer"
                                name="taskAnswer"
                                rules={[{ required: true, message: 'Please enter your answer' }]}
                            >
                                <Input placeholder="Enter your answer here" size="large" />
                            </Form.Item>
                            <Button type="primary" htmlType="submit" size="large" block>
                                Submit Answer
                            </Button>
                        </Form>
                    </div>
                )}

                {/* Step 2: Rating & Feedback */}
                {currentStep >= 2 && !ratingSubmitted && (
                    <div className="step-content">
                        <h3>⭐ Rate Your Wake-Up Experience</h3>
                        <p style={{ marginBottom: '20px', color: '#666' }}>
                            Your feedback helps us improve the service quality!
                        </p>
                        <Form
                            form={form}
                            layout="vertical"
                            onFinish={handleSubmitRating}
                        >
                            <Form.Item
                                label="How would you rate this wake-up call? (1-10)"
                                name="rating"
                                rules={[{ required: true, message: 'Please select a rating' }]}
                            >
                                <div style={{ fontSize: '32px' }}>
                                    <Rate 
                                        count={10}
                                        tooltips={['Poor', '', '', '', '', 'Average', '', '', '', 'Excellent']}
                                    />
                                </div>
                            </Form.Item>

                            <Form.Item
                                label="Additional Feedback (Optional)"
                                name="feedback"
                            >
                                <Input.TextArea 
                                    placeholder="Tell us about your experience... Was the caller friendly? Did they call at the right time? Any suggestions?"
                                    rows={4}
                                    maxLength={500}
                                />
                            </Form.Item>

                            <Button type="primary" htmlType="submit" size="large" block>
                                <HeartOutlined /> Submit Feedback
                            </Button>
                        </Form>
                    </div>
                )}

                {/* Step 3: Success */}
                {currentStep === 3 || ratingSubmitted && (
                    <div className="step-content" style={{ textAlign: 'center' }}>
                        <CheckCircleOutlined style={{ fontSize: '64px', color: '#52c41a', marginBottom: '20px' }} />
                        <h3>Thank You! 🎉</h3>
                        <p>Your wake-up confirmation and feedback have been recorded.</p>
                        
                        <Card type="inner" style={{ marginTop: '20px', marginBottom: '20px', backgroundColor: '#f6ffed', borderColor: '#52c41a' }}>
                            <SmileOutlined style={{ fontSize: '24px', marginRight: '10px', color: '#52c41a' }} />
                            <strong>You have successfully completed your wake-up call!</strong>
                            {form.getFieldValue('rating') && (
                                <p style={{ marginTop: '10px' }}>
                                    Rating: <Tag color="blue">{form.getFieldValue('rating')}/10</Tag>
                                </p>
                            )}
                        </Card>

                        <div style={{ marginTop: '30px' }}>
                            <Button type="primary" size="large" onClick={() => navigate('/dashboard')} style={{ marginRight: '10px' }}>
                                Back to Dashboard
                            </Button>
                            <Button size="large" onClick={() => navigate('/bookings')}>
                                View All Bookings
                            </Button>
                        </div>
                    </div>
                )}

                <Divider style={{ marginTop: '30px' }} />

                <div style={{ textAlign: 'center', color: '#999', fontSize: '12px' }}>
                    <MessageOutlined style={{ marginRight: '8px' }} />
                    Need help? Contact our support team at support@sleepcall.com
                </div>
            </Card>
        </div>
    );
};

export default WakeupConfirmation;
