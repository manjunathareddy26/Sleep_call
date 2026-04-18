import React from 'react';
import { Layout, Row, Col, Card, Divider, Timeline, Avatar, Space, Button } from 'antd';
import { TeamOutlined, HeartOutlined, BulbOutlined, SafetyOutlined } from '@ant-design/icons';
import { Link } from 'react-router-dom';
import './AboutUs.css';

const { Content, Footer } = Layout;

const AboutUs = () => {
    const values = [
        {
            icon: <HeartOutlined />,
            title: 'Customer First',
            description: 'We prioritize our users\' needs and strive for the best experience.'
        },
        {
            icon: <BulbOutlined />,
            title: 'Innovation',
            description: 'Constantly improving and introducing new features for better sleep solutions.'
        },
        {
            icon: <SafetyOutlined />,
            title: 'Reliability',
            description: 'Ensuring every call is made on time, every time, with a 98% success rate.'
        },
        {
            icon: <TeamOutlined />,
            title: 'Community',
            description: 'Building a supportive community of morning champions.'
        }
    ];

    const team = [
        {
            name: 'Rajesh Kumar',
            role: 'Founder & CEO',
            bio: 'Sleep entrepreneur with 10+ years in tech startups.'
        },
        {
            name: 'Priya Sharma',
            role: 'CTO',
            bio: 'Full-stack developer passionate about sleep technology.'
        },
        {
            name: 'Arjun Patel',
            role: 'Head of Operations',
            bio: 'Operations expert ensuring reliable service delivery.'
        }
    ];

    const timeline = [
        {
            date: 'January 2024',
            title: 'SleepCall Founded',
            description: 'We identified a problem - millions struggling with mornings. We had a solution.'
        },
        {
            date: 'March 2024',
            title: 'Beta Launch',
            description: 'Launched beta version with 100 early adopters in Bangalore.'
        },
        {
            date: 'July 2024',
            title: '1K Users Milestone',
            description: 'Reached 1,000 active users across India.'
        },
        {
            date: 'December 2024',
            title: 'Series A Preparation',
            description: 'Preparing for Series A funding round.'
        },
        {
            date: 'March 2025',
            title: 'Enterprise Features',
            description: 'Launching corporate wake-up solutions for companies.'
        },
        {
            date: 'Present',
            title: '10K+ Users',
            description: 'Helping over 10,000 users wake up better every day.'
        }
    ];

    return (
        <Layout className="about-layout">
            {/* Hero Section */}
            <section className="about-hero">
                <Content className="hero-content">
                    <h1 className="hero-title">About SleepCall</h1>
                    <p className="hero-subtitle">
                        Making mornings better, one wake-up call at a time
                    </p>
                </Content>
            </section>

            <Divider style={{ margin: '0' }} />

            {/* Mission & Vision */}
            <section className="mission-section">
                <Content>
                    <Row gutter={[48, 32]}>
                        <Col xs={24} md={12}>
                            <div className="mission-card">
                                <h2>Our Mission</h2>
                                <p>
                                    To revolutionize how people wake up by providing reliable, personalized, 
                                    and human-centered wake-up call services that empower millions to achieve 
                                    their goals and live their best lives.
                                </p>
                            </div>
                        </Col>
                        <Col xs={24} md={12}>
                            <div className="vision-card">
                                <h2>Our Vision</h2>
                                <p>
                                    To become the world's most trusted wake-up call service, transforming 
                                    mornings into opportunities for success and well-being through innovation 
                                    and compassionate customer service.
                                </p>
                            </div>
                        </Col>
                    </Row>
                </Content>
            </section>

            <Divider />

            {/* Why We Started */}
            <section className="why-section">
                <Content>
                    <h2 className="section-title">Why We Started</h2>
                    <Row gutter={[32, 32]}>
                        <Col xs={24} md={12}>
                            <div className="why-text">
                                <p>
                                    Over 70% of people struggle with waking up in the morning. Whether it's for work, 
                                    studies, or fitness, alarm fatigue is real. We realized that human connection 
                                    is more powerful than any alarm tone.
                                </p>
                                <p>
                                    SleepCall was born from the simple idea: what if you could be woken up by a 
                                    friendly, motivating person instead of an impersonal alarm? What if that person 
                                    could understand your needs and provide the exact level of motivation you need?
                                </p>
                                <p>
                                    Today, we're helping thousands of people conquer their mornings with compassion, 
                                    reliability, and a personal touch.
                                </p>
                            </div>
                        </Col>
                        <Col xs={24} md={12}>
                            <Card className="stats-card">
                                <div className="stat-item">
                                    <div className="stat-number">10K+</div>
                                    <div className="stat-label">Active Users</div>
                                </div>
                                <Divider />
                                <div className="stat-item">
                                    <div className="stat-number">50K+</div>
                                    <div className="stat-label">Successful Calls</div>
                                </div>
                                <Divider />
                                <div className="stat-item">
                                    <div className="stat-number">98%</div>
                                    <div className="stat-label">Success Rate</div>
                                </div>
                                <Divider />
                                <div className="stat-item">
                                    <div className="stat-number">4.8/5</div>
                                    <div className="stat-label">Average Rating</div>
                                </div>
                            </Card>
                        </Col>
                    </Row>
                </Content>
            </section>

            <Divider />

            {/* Our Values */}
            <section className="values-section">
                <Content>
                    <h2 className="section-title">Our Values</h2>
                    <Row gutter={[24, 24]}>
                        {values.map((value, idx) => (
                            <Col xs={24} sm={12} md={6} key={idx}>
                                <Card className="value-card" hoverable>
                                    <div className="value-icon">{value.icon}</div>
                                    <h3>{value.title}</h3>
                                    <p>{value.description}</p>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Content>
            </section>

            <Divider />

            {/* Journey Timeline */}
            <section className="timeline-section">
                <Content>
                    <h2 className="section-title">Our Journey</h2>
                    <Timeline
                        items={timeline.map(item => ({
                            label: item.date,
                            children: (
                                <div>
                                    <h4 style={{ marginBottom: '8px' }}>{item.title}</h4>
                                    <p>{item.description}</p>
                                </div>
                            )
                        }))}
                    />
                </Content>
            </section>

            <Divider />

            {/* Team Section */}
            <section className="team-section">
                <Content>
                    <h2 className="section-title">Meet Our Team</h2>
                    <Row gutter={[32, 32]}>
                        {team.map((member, idx) => (
                            <Col xs={24} sm={12} md={8} key={idx}>
                                <Card className="team-card" hoverable>
                                    <Avatar size={80} style={{ background: '#667eea' }}>
                                        {member.name.split(' ')[0][0]}{member.name.split(' ')[1][0]}
                                    </Avatar>
                                    <h3 style={{ marginTop: '16px' }}>{member.name}</h3>
                                    <p className="team-role">{member.role}</p>
                                    <p className="team-bio">{member.bio}</p>
                                </Card>
                            </Col>
                        ))}
                    </Row>
                </Content>
            </section>

            <Divider />

            {/* CTA Section */}
            <section className="cta-section">
                <Content>
                    <h2>Join Our Mission</h2>
                    <p>Become part of the SleepCall community and transform your mornings</p>
                    <Space>
                        <Link to="/register">
                            <Button type="primary" size="large">
                                Get Started
                            </Button>
                        </Link>
                        <Link to="/contact">
                            <Button size="large">
                                Contact Us
                            </Button>
                        </Link>
                    </Space>
                </Content>
            </section>

            <Footer className="app-footer">
                <p>&copy; 2026 SleepCall. All rights reserved. Made with ❤️ for better mornings.</p>
            </Footer>
        </Layout>
    );
};

export default AboutUs;
