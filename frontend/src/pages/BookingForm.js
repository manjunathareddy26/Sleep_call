import React, { useState } from 'react';
import { Form, Input, Button, Select, DatePicker, TimePicker, message, Card, Row, Col, Tabs, InputNumber } from 'antd';
import { useNavigate } from 'react-router-dom';
import { bookingAPI, paymentAPI } from '../api/client';
import dayjs from 'dayjs';
import './BookingForm.css';

// Single Call Form Component
const SingleCallForm = ({ onSubmit, loading }) => {
    const [form] = Form.useForm();

    return (
        <Form form={form} onFinish={onSubmit} layout="vertical" className="booking-form">
            <p className="form-description">Schedule a single wake-up call for tomorrow or any future date</p>
            
            <Row gutter={16}>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Full Name"
                        name="name"
                        rules={[
                            { required: true, message: 'Please enter your full name' },
                            { min: 2, message: 'Name must be at least 2 characters' }
                        ]}
                    >
                        <Input placeholder="Your Full Name" />
                    </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Phone Number"
                        name="phone_number"
                        rules={[
                            { required: true, message: 'Please enter your phone number' },
                            { pattern: /^[6-9]\d{9}$/, message: 'Please enter a valid 10-digit number' }
                        ]}
                    >
                        <Input placeholder="+91 XXXXXXXXXX" prefix="+91" />
                    </Form.Item>
                </Col>
            </Row>

            <Row gutter={16}>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Place / City"
                        name="place"
                        rules={[{ required: true, message: 'Please enter your place/city' }]}
                    >
                        <Input placeholder="Your City or Place" />
                    </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Wake-Up Date"
                        name="date"
                        rules={[{ required: true, message: 'Please select a date' }]}
                    >
                        <DatePicker 
                            style={{ width: '100%' }}
                            disabledDate={(d) => d < dayjs().startOf('day')} 
                        />
                    </Form.Item>
                </Col>
            </Row>

            <Form.Item
                label="Wake-Up Time"
                name="wake_up_time"
                rules={[{ required: true, message: 'Please select a time' }]}
            >
                <TimePicker format="HH:mm" placeholder="HH:mm" />
            </Form.Item>

            <Row gutter={16}>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Call Duration"
                        name="call_duration"
                        initialValue={2}
                        rules={[{ required: true }]}
                    >
                        <Select options={[
                            { label: '2 min - ₹15', value: 2 },
                            { label: '5 min - ₹25', value: 5 }
                        ]} />
                    </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Call Style"
                        name="call_style"
                        initialValue="Soft"
                        rules={[{ required: true }]}
                    >
                        <Select options={[
                            { label: '😴 Soft (Friendly & Gentle)', value: 'Soft' },
                            { label: '🔔 Strict (Firm & No-nonsense)', value: 'Strict' },
                            { label: '😤 Angry Friend (Aggressive Tone)', value: 'Angry friend' },
                            { label: '💪 Motivational Coach (Energetic & Inspiring)', value: 'Motivational coach' }
                        ]} />
                    </Form.Item>
                </Col>
            </Row>

            <Form.Item
                label="Number of Calls"
                name="repeat_calls"
                initialValue={1}
                rules={[{ required: true }]}
            >
                <Select options={[
                    { label: 'Call Once - ₹15', value: 1 },
                    { label: 'Call Until Answered - ₹25', value: 2 },
                    { label: '3 Calls (5 min apart) - ₹30', value: 3 }
                ]} />
            </Form.Item>

            <Form.Item
                label="Optional Message"
                name="optional_message"
            >
                <Input.TextArea 
                    placeholder="E.g., I have UPSC mock today, Please motivate me!" 
                    rows={2}
                    maxLength={200}
                />
            </Form.Item>

            <Button type="primary" htmlType="submit" loading={loading} block size="large">
                Proceed to Payment
            </Button>
        </Form>
    );
};

// Daily Discipline Plan Form Component
const DailyPlanForm = ({ onSubmit, loading }) => {
    const [form] = Form.useForm();

    return (
        <Form form={form} onFinish={onSubmit} layout="vertical" className="booking-form">
            <p className="form-description">Subscribe to daily wake-up calls for 7 or 30 days</p>
            
            <Row gutter={16}>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Full Name"
                        name="name"
                        rules={[
                            { required: true, message: 'Please enter your full name' },
                            { min: 2, message: 'Name must be at least 2 characters' }
                        ]}
                    >
                        <Input placeholder="Your Full Name" />
                    </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Phone Number"
                        name="phone_number"
                        rules={[
                            { required: true, message: 'Please enter your phone number' },
                            { pattern: /^[6-9]\d{9}$/, message: 'Please enter a valid 10-digit number' }
                        ]}
                    >
                        <Input placeholder="+91 XXXXXXXXXX" prefix="+91" />
                    </Form.Item>
                </Col>
            </Row>

            <Row gutter={16}>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Place / City"
                        name="place"
                        rules={[{ required: true, message: 'Please enter your place/city' }]}
                    >
                        <Input placeholder="Your City or Place" />
                    </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Select Plan"
                        name="plan_type"
                        initialValue="7days"
                        rules={[{ required: true }]}
                    >
                        <Select options={[
                            { label: '📅 7-Day Plan - ₹120 (₹17/day)', value: '7days' },
                            { label: '📅 30-Day Plan - ₹400 (₹13/day)', value: '30days' }
                        ]} />
                    </Form.Item>
                </Col>
            </Row>

            <Form.Item
                label="Wake-Up Time (Daily)"
                name="daily_time"
                rules={[{ required: true, message: 'Please select a time' }]}
            >
                <TimePicker format="HH:mm" placeholder="HH:mm" />
            </Form.Item>

            <Row gutter={16}>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Call Duration"
                        name="call_duration"
                        initialValue={2}
                        rules={[{ required: true }]}
                    >
                        <Select options={[
                            { label: '2 min', value: 2 },
                            { label: '5 min', value: 5 }
                        ]} />
                    </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Call Style"
                        name="call_style"
                        initialValue="Soft"
                        rules={[{ required: true }]}
                    >
                        <Select options={[
                            { label: '😴 Soft (Friendly & Gentle)', value: 'Soft' },
                            { label: '🔔 Strict (Firm & No-nonsense)', value: 'Strict' },
                            { label: '😤 Angry Friend (Aggressive)', value: 'Angry friend' },
                            { label: '💪 Motivational Coach (Inspiring)', value: 'Motivational coach' }
                        ]} />
                    </Form.Item>
                </Col>
            </Row>

            <Form.Item
                label="Start Date"
                name="start_date"
                rules={[{ required: true }]}
            >
                <DatePicker 
                    style={{ width: '100%' }}
                    disabledDate={(d) => d < dayjs().startOf('day')} 
                />
            </Form.Item>

            <Form.Item
                label="Purpose/Message"
                name="optional_message"
            >
                <Input.TextArea 
                    placeholder="What are you working towards? Share your daily motivation!" 
                    rows={2}
                    maxLength={200}
                />
            </Form.Item>

            <Button type="primary" htmlType="submit" loading={loading} block size="large">
                Subscribe Now
            </Button>
        </Form>
    );
};

// Corporate Plan Form Component
const CorporateForm = ({ onSubmit, loading }) => {
    const [form] = Form.useForm();

    return (
        <Form form={form} onFinish={onSubmit} layout="vertical" className="booking-form">
            <p className="form-description">Bulk wake-up calls for your company employees</p>
            
            <Row gutter={16}>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Company Name"
                        name="company_name"
                        rules={[{ required: true, message: 'Please enter company name' }]}
                    >
                        <Input placeholder="Your Company Inc." />
                    </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Contact Email"
                        name="contact_email"
                        rules={[
                            { required: true, message: 'Please enter email' },
                            { type: 'email', message: 'Please enter valid email' }
                        ]}
                    >
                        <Input placeholder="contact@company.com" />
                    </Form.Item>
                </Col>
            </Row>

            <Row gutter={16}>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Contact Phone"
                        name="contact_phone"
                        rules={[
                            { required: true, message: 'Please enter phone' },
                            { pattern: /^[6-9]\d{9}$/, message: 'Please enter valid 10-digit number' }
                        ]}
                    >
                        <Input placeholder="+91 XXXXXXXXXX" prefix="+91" />
                    </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                    <Form.Item
                        label="Number of Employees"
                        name="employee_count"
                        rules={[{ required: true, message: 'Please enter employee count' }]}
                    >
                        <InputNumber placeholder="50" min={10} />
                    </Form.Item>
                </Col>
            </Row>

            <Form.Item
                label="Call Frequency"
                name="call_frequency"
                initialValue="daily"
                rules={[{ required: true }]}
            >
                <Select options={[
                    { label: 'Daily Calls', value: 'daily' },
                    { label: 'Monthly Subscription', value: 'monthly' },
                    { label: 'Custom Schedule', value: 'custom' }
                ]} />
            </Form.Item>

            <Form.Item
                label="Organization Message"
                name="org_message"
            >
                <Input.TextArea 
                    placeholder="Add your company's motivation or message for the team"
                    rows={3}
                    maxLength={300}
                />
            </Form.Item>

            <Form.Item
                label="Company Details / Special Requirements"
                name="special_requirements"
            >
                <Input.TextArea 
                    placeholder="Any specific requirements or details we should know?"
                    rows={2}
                    maxLength={300}
                />
            </Form.Item>

            <Button type="primary" htmlType="submit" loading={loading} block size="large">
                Request Corporate Quote
            </Button>
            
            <p style={{ textAlign: 'center', marginTop: '16px', fontSize: '12px', color: '#666' }}>
                Our team will contact you within 24 hours with a customized quote
            </p>
        </Form>
    );
};

const BookingForm = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    React.useEffect(() => {
        const fetchPlans = async () => {
            try {
                const response = await paymentAPI.getPricingPlans();
                // Plans loaded successfully, can be used if needed for pricing reference
                console.log('Pricing plans loaded:', response.data);
            } catch (error) {
                message.error('Failed to load pricing plans');
            }
        };
        fetchPlans();
    }, []);

    const onSubmit = async (values) => {
        setLoading(true);
        try {
            let bookingData = {
                phone_number: values.phone_number || values.contact_phone,
                name: values.name,
                place: values.place,
                call_style: values.call_style || 'Soft',
                optional_message: values.optional_message,
            };

            // Handle different booking types
            if (values.plan_type) {
                // Daily Discipline Plan
                const planDays = values.plan_type === '7days' ? 7 : 30;
                bookingData = {
                    ...bookingData,
                    plan_type: values.plan_type,
                    booking_type: 'daily_plan',
                    wake_up_time: values.daily_time.format('HH:mm:ss'),
                    start_date: values.start_date.format('YYYY-MM-DD'),
                    call_duration: values.call_duration || 2,
                    repeat_calls: 1,
                    total_calls: planDays
                };
                const bookingResponse = await bookingAPI.createBooking(bookingData);
                message.success('Daily plan created! Proceeding to payment...');
                navigate(`/payment/${bookingResponse.data.bookingId}`);
            } else if (values.company_name) {
                // Corporate Plan
                bookingData = {
                    ...bookingData,
                    company_name: values.company_name,
                    contact_email: values.contact_email,
                    employee_count: values.employee_count,
                    call_frequency: values.call_frequency,
                    org_message: values.org_message,
                    special_requirements: values.special_requirements,
                    booking_type: 'corporate'
                };
                await bookingAPI.createBooking(bookingData);
                message.success('Corporate booking request submitted! Our team will contact you within 24 hours.');
                navigate('/dashboard');
            } else {
                // Single Call
                bookingData = {
                    ...bookingData,
                    wake_up_time: values.wake_up_time.format('HH:mm:ss'),
                    date: values.date.format('YYYY-MM-DD'),
                    call_duration: values.call_duration || 2,
                    repeat_calls: values.repeat_calls || 1,
                    booking_type: 'single'
                };
                const bookingResponse = await bookingAPI.createBooking(bookingData);
                const bookingId = bookingResponse.data.bookingId;
                message.success('Booking created! Proceeding to payment...');
                navigate(`/payment/${bookingId}`);
            }
        } catch (error) {
            console.error('Booking error:', error);
            message.error(error.response?.data?.message || 'Booking failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="booking-container">
            <div className="booking-box">
                <h1>📞 Schedule Your Wake-Up Call</h1>
                <p className="booking-subtitle">Choose your preferred plan and customize your wake-up experience</p>
                
                <Tabs 
                    defaultActiveKey="single" 
                    className="booking-tabs"
                >
                    {/* Single Call Tab */}
                    <Tabs.TabPane tab="Single Call" key="single">
                        <SingleCallForm onSubmit={onSubmit} loading={loading} />
                    </Tabs.TabPane>

                    {/* Daily Discipline Plan Tab */}
                    <Tabs.TabPane tab="Daily Plan" key="daily-plan">
                        <DailyPlanForm onSubmit={onSubmit} loading={loading} />
                    </Tabs.TabPane>

                    {/* Corporate Plans Tab */}
                    <Tabs.TabPane tab="Corporate" key="corporate">
                        <CorporateForm onSubmit={onSubmit} loading={loading} />
                    </Tabs.TabPane>
                </Tabs>

                <div className="pricing-info">
                    <h3>💰 Available Plans</h3>
                    <Row gutter={[16, 16]}>
                        <Col xs={24} sm={12} md={6}>
                            <Card>
                                <h4>Single Call</h4>
                                <p>₹20</p>
                                <small>One-time wake-up call</small>
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6}>
                            <Card>
                                <h4>7 Calls</h4>
                                <p>₹120</p>
                                <small>Weekly subscription</small>
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6}>
                            <Card>
                                <h4>30 Calls</h4>
                                <p>₹400</p>
                                <small>Monthly subscription</small>
                            </Card>
                        </Col>
                        <Col xs={24} sm={12} md={6}>
                            <Card>
                                <h4>Corporate</h4>
                                <p>Custom</p>
                                <small>Enterprise pricing</small>
                            </Card>
                        </Col>
                    </Row>
                </div>
            </div>
        </div>
    );
};

export default BookingForm;
