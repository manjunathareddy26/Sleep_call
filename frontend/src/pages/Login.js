import React, { useState, useContext } from 'react';
import { Form, Input, Button, message } from 'antd';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../api/client';
import { AuthContext } from '../context/AuthContext';
import './Auth.css';

const Login = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();
    const { setToken, setUser } = useContext(AuthContext);

    const onLogin = async (values) => {
        setLoading(true);
        try {
            const response = await authAPI.login(values.email, values.password);
            setToken(response.data.token);
            setUser({ id: response.data.userId, email: values.email });
            message.success('Login successful');
            navigate('/dashboard');
        } catch (error) {
            message.error(error.response?.data?.message || 'Login failed');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h1>SleepCall - Login</h1>
                <Form onFinish={onLogin} layout="vertical">
                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[{ required: true, type: 'email' }]}
                    >
                        <Input placeholder="your@email.com" />
                    </Form.Item>
                    <Form.Item
                        label="Password"
                        name="password"
                        rules={[{ required: true }]}
                    >
                        <Input.Password placeholder="Your password" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit" loading={loading} block>
                        Login
                    </Button>
                    <p style={{ marginTop: '20px', textAlign: 'center' }}>
                        Don't have an account? <a href="/register">Register</a>
                    </p>
                </Form>
            </div>
        </div>
    );
};

export default Login;
