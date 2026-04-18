import React, { useContext } from 'react';
import { Layout, Button, Row, Col, Card, Statistic, Divider, Space, Carousel, Tag } from 'antd';
import { PhoneOutlined, CheckCircleOutlined, SafetyOutlined, ClockCircleOutlined, SmileOutlined, RocketOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Home.css';

const { Content, Footer } = Layout;

const Home = () => {
    const navigate = useNavigate();
    const { token } = useContext(AuthContext);

    const handleGetStarted = () => {
        if (token) {
            navigate('/book');
        } else {
            navigate('/register');
        }
    };

    const features = [
        {
            icon: <PhoneOutlined className="feature-icon" />,
            title: 'Real Human Calls',
            description: 'Get woken up by friendly callers, not alarms. A personal touch to start your day.',
            color: '#667eea'
        },
        {
            icon: <CheckCircleOutlined className="feature-icon" />,
            title: 'Personalized Service',
            description: 'Choose your call style (Soft, Strict, Motivational) and preferred language.',
            color: '#764ba2'
        },
        {
            icon: <SafetyOutlined className="feature-icon" />,
            title: '100% Reliable',
            description: 'With multiple repeat calls, we ensure you never sleep through important events.',
            color: '#f093fb'
        },
        {
            icon: <ClockCircleOutlined className="feature-icon" />,
            title: 'Flexible Scheduling',
            description: 'Book calls for any time, any day. Flexible plans for your lifestyle.',
            color: '#4facfe'
        },
        {
            icon: <SmileOutlined className="feature-icon" />,
            title: 'Rated & Reviewed',
            description: 'Rate your callers and provide feedback to ensure quality service.',
            color: '#43e97b'
        },
        {
            icon: <RocketOutlined className="feature-icon" />,
            title: 'Wake-up Tasks',
            description: 'Answer math questions or complete tasks to ensure you\'re truly awake.',
            color: '#fa709a'
        }
    ];

    const testimonials = [
        {
            name: 'Rajesh Kumar',
            role: 'UPSC Aspirant',
            text: 'SleepCall helped me stick to my morning routine. The friendly callers make it so much better than an alarm!',
            rating: 5
        },
        {
            name: 'Priya Singh',
            role: 'Fitness Enthusiast',
            text: 'Never missed a gym session again. The motivational callers are amazing!',
            rating: 5
        },
        {
            name: 'Arjun Patel',
            role: 'Night Shift Worker',
            text: 'Perfect for my irregular sleep schedule. Highly recommended!',
            rating: 5
        }
    ];

    const stats = [
        { label: 'Successful Calls', value: '50K+' },
        { label: 'Happy Users', value: '10K+' },
        { label: 'Average Rating', value: '4.8/5' },
        { label: 'Success Rate', value: '98%' }
    ];

    return (
        <Layout className="home-layout">
            {/* Hero Section */}
            <section className="hero-section">
                <Content className="hero-content">
                    <Row gutter={[48, 32]} align="middle">
                        <Col xs={24} md={12} className="hero-text">
                            <h1 className="hero-title">Never Sleep Through Again</h1>
                            <p className="hero-subtitle">
                                Get woken up by friendly, real people. Say goodbye to alarms and hello to reliable morning calls.
                            </p>
                            <Space size="large" className="hero-buttons">
                                <Button
                                    size="large"
                                    type="primary"
                                    className="primary-button"
                                    onClick={handleGetStarted}
                                >
                                    Get Started Now
                                </Button>
                                <Link to="/about">
                                    <Button size="large" className="secondary-button">
                                        Learn More
                                    </Button>
                                </Link>
                            </Space>
                        </Col>
                        <Col xs={24} md={12} className="hero-image">
                            <div className="hero-graphic">
                                <div className="circle circle-1"></div>
                                <div className="circle circle-2"></div>
                                <div className="circle circle-3"></div>
                                <PhoneOutlined className="hero-phone-icon" />
                            </div>
                        </Col>
                    </Row>
                </Content>
            </section>

            <Divider style={{ margin: '0' }} />

            {/* Stats Section */}
            <section className="stats-section">
                <Content>
                    <Row gutter={[32, 32]} justify="center">
                        {stats.map((stat, idx) => (
                            <Col xs={12} md={6} key={idx}>
                                <Statistic
                                    title={stat.label}
                                    value={stat.value}
                                    position="center"
                                    className="stat-counter"
                                />
                            </Col>
                        ))}
                    </Row>
                </Content>
            </section>

            <Divider />

            {/* Features Section */}
            <section className="features-section">
                <Content>
                    <h2 className="section-title">Why Choose SleepCall?</h2>
                    <Row gutter={[24, 24]}>
                        {features.map((feature, idx) => (
                            <Col xs={24} sm={12} md={8} key={idx}>
                                <Card className="feature-card" hoverable>
                                    <div style={{ color: feature.color }} className="feature-icon-wrapper">
                                        {feature.icon}
                                    </div>
                                    <h3 className="feature-title">{feature.title}</h3>
                                    <p className="feature-description">{feature.description}</p>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Content>
            </section>

            <Divider />

            {/* How It Works Section */}
            <section className="how-it-works">
                <Content>
                    <h2 className="section-title">How It Works</h2>
                    <Row gutter={[32, 32]} justify="center">
                        <Col xs={24} sm={12} md={6} className="steps">
                            <div className="step-number">1</div>
                            <h4>Sign Up</h4>
                            <p>Create your account with email and phone number</p>
                        </Col>
                        <Col xs={24} sm={12} md={6} className="steps">
                            <div className="step-number">2</div>
                            <h4>Book a Call</h4>
                            <p>Choose your preferred time, style, and duration</p>
                        </Col>
                        <Col xs={24} sm={12} md={6} className="steps">
                            <div className="step-number">3</div>
                            <h4>Make Payment</h4>
                            <p>Secure payment through Razorpay</p>
                        </Col>
                        <Col xs={24} sm={12} md={6} className="steps">
                            <div className="step-number">4</div>
                            <h4>Get Your Call</h4>
                            <p>Receive a friendly wake-up call at your time</p>
                        </Col>
                    </Row>
                </Content>
            </section>

            <Divider />

            {/* Testimonials Section */}
            <section className="testimonials-section">
                <Content>
                    <h2 className="section-title">What Our Users Say</h2>
                    <Carousel autoplay dots={{ className: 'carousel-dots' }} className="testimonials-carousel">
                        {testimonials.map((testimonial, idx) => (
                            <div key={idx}>
                                <Card className="testimonial-card">
                                    <div className="testimonial-rating">
                                        {'⭐'.repeat(testimonial.rating)}
                                    </div>
                                    <p className="testimonial-text">"{testimonial.text}"</p>
                                    <p className="testimonial-author">
                                        <strong>{testimonial.name}</strong>
                                    </p>
                                    <Tag color="blue">{testimonial.role}</Tag>
                                </Card>
                            </div>
                        ))}
                    </Carousel>
                </Content>
            </section>

            <Divider />

            {/* CTA Section */}
            <section className="cta-section">
                <Content className="cta-content">
                    <h2>Ready to Wake Up Better?</h2>
                    <p>Join thousands of users who never miss important moments</p>
                    <Button
                        size="large"
                        type="primary"
                        className="cta-button"
                        onClick={handleGetStarted}
                    >
                        Start Free Trial Now
                    </Button>
                </Content>
            </section>

            <Divider />

            {/* Admin Portal Section */}
            <section className="admin-section" style={{ background: '#f5f7fa', padding: '40px 20px', textAlign: 'center' }}>
                <Content>
                    <h3 style={{ marginBottom: '20px' }}>Admin Portal</h3>
                    <p style={{ marginBottom: '20px', color: '#666' }}>
                        Are you an admin? Access the management dashboard to manage calls, approvals, and revenue analytics.
                    </p>
                    <Link to="/admin-login">
                        <Button type="primary" size="large" style={{ background: '#667eea' }}>
                            👨‍💼 Go to Admin Panel
                        </Button>
                    </Link>
                </Content>
            </section>

            {/* Footer */}
            <Footer className="app-footer">
                <Row gutter={[48, 24]}>
                    <Col xs={24} sm={12} md={6}>
                        <h4>SleepCall</h4>
                        <p>Making mornings better, one call at a time.</p>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <h4>Quick Links</h4>
                        <Space direction="vertical" size="small">
                            <Link to="/">Home</Link>
                            <Link to="/about">About Us</Link>
                            <Link to="/contact">Contact</Link>
                        </Space>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <h4>Support</h4>
                        <Space direction="vertical" size="small">
                            <a href="mailto:support@sleepcall.com">Email Support</a>
                            <a href="tel:+918500000000">Call Us</a>
                            <button onClick={() => navigate('/contact')} style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>FAQ</button>
                        </Space>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <h4>Legal</h4>
                        <Space direction="vertical" size="small">
                            <button onClick={() => navigate('/contact')} style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>Privacy Policy</button>
                            <button onClick={() => navigate('/contact')} style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>Terms of Service</button>
                            <button onClick={() => navigate('/contact')} style={{ background: 'none', border: 'none', color: '#ccc', cursor: 'pointer', padding: 0, textDecoration: 'underline' }}>Cookie Policy</button>
                        </Space>
                    </Col>
                </Row>
                <Divider />
                <div className="footer-bottom">
                    <p>&copy; 2026 SleepCall. All rights reserved. Made with ❤️ for better mornings.</p>
                </div>
            </Footer>
        </Layout>
    );
};

export default Home;
