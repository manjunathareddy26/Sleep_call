import React, { useState, useEffect } from 'react';
import { Table, Card, Button, Modal, Rate, Input, message, Row, Col, Statistic, Divider, Tag, Space, Empty, Spin, Layout } from 'antd';
import { useNavigate } from 'react-router-dom';
import { PlusOutlined, CalendarOutlined, CheckCircleOutlined, PhoneOutlined, StarOutlined } from '@ant-design/icons';
import { bookingAPI, authAPI } from '../api/client';
import './Dashboard.css';

const { Content } = Layout;

const Dashboard = () => {
    const [bookings, setBookings] = useState([]);
    const [userProfile, setUserProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedBooking, setSelectedBooking] = useState(null);
    const [feedbackModal, setFeedbackModal] = useState(false);
    const [rating, setRating] = useState(0);
    const [feedback, setFeedback] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [profileResponse, bookingsResponse] = await Promise.all([
                authAPI.getProfile(),
                bookingAPI.getMyBookings()
            ]);
            setUserProfile(profileResponse.data);
            setBookings(bookingsResponse.data);
        } catch (error) {
            console.error('Error loading dashboard:', error);
            message.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleFeedback = (booking) => {
        setSelectedBooking(booking);
        setFeedbackModal(true);
    };

    const submitFeedback = async () => {
        if (rating === 0) {
            message.warning('Please provide a rating');
            return;
        }
        try {
            await bookingAPI.confirmWakeup(selectedBooking.id, {
                confirmation_status: 'Woke up',
                rating,
                feedback
            });
            message.success('Thank you for your feedback! 🎉');
            setFeedbackModal(false);
            setRating(0);
            setFeedback('');
            await fetchData();
        } catch (error) {
            console.error('Error submitting feedback:', error);
            message.error('Failed to submit feedback');
        }
    };

    // Calculate statistics
    const stats = {
        totalBookings: bookings.length,
        completedBookings: bookings.filter(b => b.status === 'Completed').length,
        upcomingBookings: bookings.filter(b => b.status === 'Pending').length,
        averageRating: bookings.length > 0 
            ? (bookings.reduce((sum, b) => sum + (b.rating || 0), 0) / bookings.filter(b => b.rating).length).toFixed(1)
            : 0
    };

    const columns = [
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            sorter: (a, b) => new Date(a.date) - new Date(b.date),
            render: (date) => new Date(date).toLocaleDateString('en-IN')
        },
        {
            title: 'Time',
            dataIndex: 'wake_up_time',
            key: 'time',
            render: (time) => <span><PhoneOutlined /> {time}</span>
        },
        {
            title: 'Duration',
            dataIndex: 'call_duration',
            key: 'duration',
            render: (duration) => `${duration} min`,
            align: 'center'
        },
        {
            title: 'Style',
            dataIndex: 'call_style',
            key: 'style',
            render: (style) => <Tag color="blue">{style}</Tag>
        },
        {
            title: 'Status',
            dataIndex: 'status',
            key: 'status',
            render: (status) => {
                let color = 'default';
                if (status === 'Completed') color = 'success';
                else if (status === 'Failed') color = 'error';
                else if (status === 'Pending') color = 'processing';
                return <Tag color={color}>{status}</Tag>;
            }
        },
        {
            title: 'Rating',
            dataIndex: 'rating',
            key: 'rating',
            align: 'center',
            render: (rating) => rating ? (
                <span><StarOutlined style={{ color: '#faad14' }} /> {rating}/5</span>
            ) : <span style={{ color: '#999' }}>—</span>
        },
        {
            title: 'Action',
            key: 'action',
            width: 150,
            align: 'center',
            render: (_, booking) => (
                booking.status === 'Completed' && !booking.rating ? (
                    <Button type="primary" size="small" onClick={() => handleFeedback(booking)}>
                        Rate
                    </Button>
                ) : null
            )
        }
    ];

    if (loading) {
        return (
            <div className="dashboard-loading">
                <Spin size="large" />
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <Layout className="dashboard-layout">
            <Content className="dashboard-container">
                {/* Header Section */}
                <div className="dashboard-header">
                    <div className="header-content">
                        <div>
                            <h1>👋 Welcome back, {userProfile?.name}!</h1>
                            <p>Here's an overview of your wake-up calls and bookings</p>
                        </div>
                        <Button
                            type="primary"
                            size="large"
                            icon={<PlusOutlined />}
                            onClick={() => navigate('/book')}
                            className="book-button"
                        >
                            Book New Wake-Up Call
                        </Button>
                    </div>
                </div>

                <Divider />

                {/* Statistics Section */}
                <Row gutter={[24, 24]} className="stats-section">
                    <Col xs={24} sm={12} md={6}>
                        <Card className="stat-card" hoverable>
                            <Statistic
                                title="Total Bookings"
                                value={stats.totalBookings}
                                prefix={<CalendarOutlined />}
                                valueStyle={{ color: '#667eea', fontSize: '28px' }}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Card className="stat-card" hoverable>
                            <Statistic
                                title="Completed Calls"
                                value={stats.completedBookings}
                                prefix={<CheckCircleOutlined />}
                                valueStyle={{ color: '#52c41a', fontSize: '28px' }}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Card className="stat-card" hoverable>
                            <Statistic
                                title="Upcoming Calls"
                                value={stats.upcomingBookings}
                                prefix={<PhoneOutlined />}
                                valueStyle={{ color: '#faad14', fontSize: '28px' }}
                            />
                        </Card>
                    </Col>
                    <Col xs={24} sm={12} md={6}>
                        <Card className="stat-card" hoverable>
                            <Statistic
                                title="Average Rating"
                                value={stats.averageRating}
                                suffix="/ 5"
                                prefix={<StarOutlined />}
                                valueStyle={{ color: '#f5222d', fontSize: '28px' }}
                            />
                        </Card>
                    </Col>
                </Row>

                {/* Profile Section */}
                <Row gutter={[24, 24]} className="profile-section">
                    <Col xs={24} md={12}>
                        <Card title="📌 Your Information" className="profile-card">
                            <Space direction="vertical" size="large" style={{ width: '100%' }}>
                                <div className="profile-item">
                                    <span className="profile-label">Email:</span>
                                    <span className="profile-value">{userProfile?.email}</span>
                                </div>
                                <div className="profile-item">
                                    <span className="profile-label">Phone:</span>
                                    <span className="profile-value">{userProfile?.phone}</span>
                                </div>
                                <div className="profile-item">
                                    <span className="profile-label">Language:</span>
                                    <Tag color="blue">{userProfile?.language || 'English'}</Tag>
                                </div>
                                <div className="profile-item">
                                    <span className="profile-label">Purpose:</span>
                                    <Tag color="purple">{userProfile?.purpose || 'Other'}</Tag>
                                </div>
                                <div className="profile-item">
                                    <span className="profile-label">Location:</span>
                                    <span className="profile-value">{userProfile?.place || 'Not specified'}</span>
                                </div>
                            </Space>
                        </Card>
                    </Col>
                    <Col xs={24} md={12}>
                        <Card title="💡 Quick Tips" className="tips-card">
                            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                                <div className="tip-item">
                                    <p><strong>✓ Tip 1:</strong> Set reminders 5 minutes before your scheduled call</p>
                                </div>
                                <div className="tip-item">
                                    <p><strong>✓ Tip 2:</strong> Keep your phone nearby for the wake-up call</p>
                                </div>
                                <div className="tip-item">
                                    <p><strong>✓ Tip 3:</strong> Rate your calls to help us improve the service</p>
                                </div>
                                <div className="tip-item">
                                    <p><strong>✓ Tip 4:</strong> Choose the call style that works best for you</p>
                                </div>
                            </Space>
                        </Card>
                    </Col>
                </Row>

                {/* Bookings Table */}
                <Card 
                    title={`📞 Your Wake-Up Calls (${bookings.length})`}
                    className="bookings-card"
                    extra={
                        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/book')}>
                            Add New
                        </Button>
                    }
                >
                    {bookings.length > 0 ? (
                        <Table
                            columns={columns}
                            dataSource={bookings.map((b, idx) => ({ ...b, key: idx }))}
                            pagination={{ pageSize: 10, showSizeChanger: true }}
                            className="bookings-table"
                        />
                    ) : (
                        <Empty
                            description="No bookings yet"
                            style={{ marginTop: 50, marginBottom: 50 }}
                        >
                            <Button type="primary" onClick={() => navigate('/book')}>
                                Book Your First Wake-Up Call
                            </Button>
                        </Empty>
                    )}
                </Card>

                {/* Feedback Modal */}
                <Modal
                    title="📝 Share Your Feedback"
                    open={feedbackModal}
                    onOk={submitFeedback}
                    onCancel={() => {
                        setFeedbackModal(false);
                        setRating(0);
                        setFeedback('');
                    }}
                    okText="Submit"
                    cancelText="Cancel"
                >
                    <Divider />
                    <div style={{ marginBottom: '20px' }}>
                        <p style={{ marginBottom: '10px', fontWeight: '600' }}>
                            How would you rate this wake-up call?
                        </p>
                        <Rate value={rating} onChange={setRating} style={{ fontSize: 24 }} />
                    </div>
                    <div>
                        <p style={{ marginBottom: '10px', fontWeight: '600' }}>
                            Additional feedback (optional)
                        </p>
                        <Input.TextArea
                            placeholder="Share your experience, suggestions, or any issues..."
                            rows={4}
                            value={feedback}
                            onChange={(e) => setFeedback(e.target.value)}
                            maxLength={500}
                            showCount
                        />
                    </div>
                </Modal>
            </Content>
        </Layout>
    );
};

export default Dashboard;
