import React, { useState, useContext } from 'react';
import { Form, Input, Button, message, Row, Col, Divider } from 'antd';
import { LockOutlined, MailOutlined, LoginOutlined } from '@ant-design/icons';
import { useNavigate, Link } from 'react-router-dom';
import { adminAPI } from '../api/client';
import { AuthContext } from '../context/AuthContext';
import './AdminLogin.css';

const AdminLogin = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { setToken, setUser } = useContext(AuthContext);

    const onAdminLogin = async (values) => {
        setLoading(true);
        try {
            const response = await adminAPI.adminLogin(values.email, values.password);
            setToken(response.data.token);
            setUser({ id: response.data.userId, email: values.email, isAdmin: true });
            message.success('Admin login successful');
            navigate('/admin');
        } catch (error) {
            message.error(error.response?.data?.message || 'Admin login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="admin-login-wrapper">
            <div className="admin-login-container">
                <Row gutter={[32, 32]} align="middle" style={{ height: '100%' }}>
                    {/* Left Side - Welcome Section */}
                    <Col xs={24} md={12} className="admin-welcome-section">
                        <div className="welcome-content">
                            <h1 className="welcome-title">SleepCall</h1>
                            <h2 className="welcome-subtitle">Admin Portal</h2>
                            <p className="welcome-description">
                                Manage wake-up calls, approvals, corporate plans, and revenue analytics from one powerful dashboard.
                            </p>
                            
                            <div className="features-list">
                                <div className="feature-item">
                                    <span className="feature-icon">📞</span>
                                    <span>Call Management</span>
                                </div>
                                <div className="feature-item">
                                    <span className="feature-icon">✅</span>
                                    <span>Booking Approvals</span>
                                </div>
                                <div className="feature-item">
                                    <span className="feature-icon">🏢</span>
                                    <span>Corporate Plans</span>
                                </div>
                                <div className="feature-item">
                                    <span className="feature-icon">💰</span>
                                    <span>Revenue Analytics</span>
                                </div>
                            </div>

                            <Divider style={{ margin: '30px 0' }} />

                            <p className="login-hint" style={{ color: '#888', fontSize: '14px' }}>
                                Only authorized admins can access this portal.
                            </p>
                        </div>
                    </Col>

                    {/* Right Side - Login Form */}
                    <Col xs={24} md={12} className="admin-form-section">
                        <div className="login-form-box">
                            <div className="form-header">
                                <h3>Admin Login</h3>
                                <p>Enter your credentials to access the dashboard</p>
                            </div>

                            <Form 
                                onFinish={onAdminLogin} 
                                layout="vertical"
                                className="admin-form"
                                requiredMark={false}
                            >
                                <Form.Item
                                    label="Email Address"
                                    name="email"
                                    rules={[
                                        { required: true, message: 'Please enter your email' },
                                        { type: 'email', message: 'Please enter valid email' }
                                    ]}
                                    className="form-item"
                                >
                                    <Input 
                                        placeholder="Enter your admin email"
                                        prefix={<MailOutlined className="form-icon" />}
                                        size="large"
                                        className="form-input"
                                    />
                                </Form.Item>

                                <Form.Item
                                    label="Password"
                                    name="password"
                                    rules={[{ required: true, message: 'Please enter your password' }]}
                                    className="form-item"
                                >
                                    <Input.Password 
                                        placeholder="Enter your password"
                                        prefix={<LockOutlined className="form-icon" />}
                                        size="large"
                                        className="form-input"
                                    />
                                </Form.Item>

                                <Button 
                                    type="primary" 
                                    htmlType="submit" 
                                    loading={loading} 
                                    block
                                    size="large"
                                    className="login-button"
                                    icon={<LoginOutlined />}
                                >
                                    {loading ? 'Logging in...' : 'Login to Dashboard'}
                                </Button>
                            </Form>

                            <Divider />

                            <div className="form-footer">
                                <p style={{ marginBottom: '15px', color: '#666', fontSize: '14px' }}>
                                    Not an admin?
                                </p>
                                <Link to="/">
                                    <Button type="link" className="back-home-btn">
                                        ← Back to Home
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>
        </div>
    );
};

export default AdminLogin;
