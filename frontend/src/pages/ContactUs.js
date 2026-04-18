import React, { useState } from 'react';
import { Layout, Form, Input, Button, Row, Col, Card, Space, message, Divider } from 'antd';
import { PhoneOutlined, MailOutlined, EnvironmentOutlined } from '@ant-design/icons';
import './ContactUs.css';

const { Content, Footer } = Layout;

const ContactUs = () => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (values) => {
        setLoading(true);
        try {
            // Simulate API call - replace with actual backend call
            console.log('Form values:', values);
            
            // Here you would normally call your backend API
            // await contactAPI.sendMessage(values);
            
            setTimeout(() => {
                message.success('Message sent successfully! We\'ll get back to you soon.');
                form.resetFields();
                setLoading(false);
            }, 1000);
        } catch (error) {
            console.error('Error sending message:', error);
            message.error('Failed to send message. Please try again.');
            setLoading(false);
        }
    };

    const contactInfo = [
        {
            icon: <MailOutlined />,
            title: 'Email',
            value: 'support@sleepcall.com',
            description: 'Send us your queries'
        },
        {
            icon: <PhoneOutlined />,
            title: 'Phone',
            value: '+91 85000 00000',
            description: 'Call us during business hours'
        },
        {
            icon: <EnvironmentOutlined />,
            title: 'Address',
            value: 'Bangalore, India',
            description: 'Headquarters'
        }
    ];

    return (
        <Layout className="contact-layout">
            {/* Hero Section */}
            <section className="contact-hero">
                <Content className="hero-content">
                    <h1 className="hero-title">Get In Touch</h1>
                    <p className="hero-subtitle">
                        Have questions? We'd love to hear from you. Send us a message!
                    </p>
                </Content>
            </section>

            <Divider style={{ margin: '0' }} />

            {/* Contact Info Cards */}
            <section className="contact-info-section">
                <Content>
                    <Row gutter={[24, 24]}>
                        {contactInfo.map((info, idx) => (
                            <Col xs={24} sm={12} md={8} key={idx}>
                                <Card className="info-card" hoverable>
                                    <div className="info-icon">{info.icon}</div>
                                    <h3>{info.title}</h3>
                                    <p className="info-value">{info.value}</p>
                                    <p className="info-description">{info.description}</p>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Content>
            </section>

            <Divider />

            {/* Contact Form Section */}
            <section className="contact-form-section">
                <Content>
                    <Row gutter={[48, 32]}>
                        <Col xs={24} md={12}>
                            <div className="form-info">
                                <h2>Send us a Message</h2>
                                <p>
                                    We're available 24/7 to help you with any inquiries about SleepCall. 
                                    Fill out the form and we'll respond within 24 hours.
                                </p>
                                <Space direction="vertical" size="large" style={{ marginTop: '30px' }}>
                                    <div className="info-item">
                                        <h4>📧 Response Time</h4>
                                        <p>Usually within 24 hours</p>
                                    </div>
                                    <div className="info-item">
                                        <h4>🌍 Support Language</h4>
                                        <p>English, Hindi, Telugu</p>
                                    </div>
                                    <div className="info-item">
                                        <h4>⏰ Business Hours</h4>
                                        <p>9:00 AM - 9:00 PM IST, Monday to Saturday</p>
                                    </div>
                                </Space>
                            </div>
                        </Col>
                        <Col xs={24} md={12}>
                            <Card className="form-card">
                                <Form
                                    form={form}
                                    layout="vertical"
                                    onFinish={handleSubmit}
                                    autoComplete="off"
                                >
                                    <Form.Item
                                        name="name"
                                        label="Full Name"
                                        rules={[
                                            { required: true, message: 'Please enter your name' },
                                            { min: 2, message: 'Name must be at least 2 characters' }
                                        ]}
                                    >
                                        <Input
                                            placeholder="Your full name"
                                            size="large"
                                            className="form-input"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="email"
                                        label="Email Address"
                                        rules={[
                                            { required: true, message: 'Please enter your email' },
                                            { type: 'email', message: 'Please enter a valid email' }
                                        ]}
                                    >
                                        <Input
                                            placeholder="your.email@example.com"
                                            size="large"
                                            className="form-input"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="phone"
                                        label="Phone Number"
                                        rules={[
                                            { required: true, message: 'Please enter your phone number' },
                                            {
                                                pattern: /^[0-9]{10}$/,
                                                message: 'Please enter a valid 10-digit phone number'
                                            }
                                        ]}
                                    >
                                        <Input
                                            placeholder="10-digit phone number"
                                            size="large"
                                            className="form-input"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="subject"
                                        label="Subject"
                                        rules={[
                                            { required: true, message: 'Please enter a subject' },
                                            { min: 5, message: 'Subject must be at least 5 characters' }
                                        ]}
                                    >
                                        <Input
                                            placeholder="What is this about?"
                                            size="large"
                                            className="form-input"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="category"
                                        label="Category"
                                        rules={[{ required: true, message: 'Please select a category' }]}
                                    >
                                        <Input
                                            placeholder="e.g., Feedback, Support, Billing, Partnership"
                                            size="large"
                                            className="form-input"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="message"
                                        label="Message"
                                        rules={[
                                            { required: true, message: 'Please enter your message' },
                                            { min: 10, message: 'Message must be at least 10 characters' }
                                        ]}
                                    >
                                        <Input.TextArea
                                            placeholder="Tell us more about your inquiry..."
                                            rows={5}
                                            style={{ resize: 'none' }}
                                            className="form-input"
                                        />
                                    </Form.Item>

                                    <Form.Item>
                                        <Button
                                            type="primary"
                                            size="large"
                                            loading={loading}
                                            block
                                            className="submit-button"
                                        >
                                            {loading ? 'Sending...' : 'Send Message'}
                                        </Button>
                                    </Form.Item>
                                </Form>
                            </Card>
                        </Col>
                    </Row>
                </Content>
            </section>

            <Divider />

            {/* FAQ Section */}
            <section className="faq-section">
                <Content>
                    <h2 className="section-title">Frequently Asked Questions</h2>
                    <Row gutter={[24, 24]}>
                        {[
                            {
                                q: 'How quickly will I receive a response?',
                                a: 'We typically respond to all inquiries within 24 hours during business days.'
                            },
                            {
                                q: 'What if I need urgent support?',
                                a: 'Call us at +91 85000 00000 during business hours for immediate assistance.'
                            },
                            {
                                q: 'Do you offer phone support?',
                                a: 'Yes! We offer phone support Monday to Saturday, 9:00 AM - 9:00 PM IST.'
                            },
                            {
                                q: 'Can I request a demo?',
                                a: 'Absolutely! Email us at support@sleepcall.com or fill the contact form to request a demo.'
                            }
                        ].map((item, idx) => (
                            <Col xs={24} md={12} key={idx}>
                                <Card className="faq-card">
                                    <h4>{item.q}</h4>
                                    <p>{item.a}</p>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Content>
            </section>

            <Footer className="app-footer">
                <p>&copy; 2026 SleepCall. All rights reserved. We're always here to help!</p>
            </Footer>
        </Layout>
    );
};

export default ContactUs;
