import React, { useState } from 'react';
import { Form, Input, Button, Select, message, Result } from 'antd';
import { useNavigate } from 'react-router-dom';
import { authAPI } from '../api/client';
import './Auth.css';

const Register = ({ onSuccess }) => {
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1); // Step 1: Register, Step 2: OTP Verification, Step 3: Success
    const [email, setEmail] = useState('');
    const navigate = useNavigate();

    const onRegister = async (values) => {
        setLoading(true);
        try {
            await authAPI.register(values);
            message.success('OTP sent to your email');
            setEmail(values.email);
            localStorage.setItem('registerEmail', values.email);
            setStep(2);
        } catch (error) {
            message.error(error.response?.data?.message || 'Registration failed');
        } finally {
            setLoading(false);
        }
    };

    const onVerifyOTP = async (otp) => {
        setLoading(true);
        const registerEmail = email || localStorage.getItem('registerEmail');
        try {
            await authAPI.verifyOTP(registerEmail, otp);
            message.success('Email verified successfully!');
            localStorage.removeItem('registerEmail');
            setStep(3); // Show success screen
        } catch (error) {
            message.error(error.response?.data?.message || 'OTP verification failed');
        } finally {
            setLoading(false);
        }
    };

    const goToLogin = () => {
        navigate('/login');
    };

    return (
        <div className="auth-container">
            <div className="auth-box">
                <h1>SleepCall - Register</h1>
                {step === 1 ? (
                    <Form onFinish={onRegister} layout="vertical">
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
                            rules={[{ required: true, min: 6 }]}
                        >
                            <Input.Password placeholder="Min 6 characters" />
                        </Form.Item>
                        <Form.Item
                            label="Name"
                            name="name"
                            rules={[{ required: true }]}
                        >
                            <Input placeholder="Your name" />
                        </Form.Item>
                        <Form.Item
                            label="Phone"
                            name="phone"
                            rules={[{ required: true }]}
                        >
                            <Input placeholder="Your phone number" />
                        </Form.Item>
                        <Form.Item
                            label="Language"
                            name="language"
                            initialValue="English"
                        >
                            <Select options={[
                                { label: 'English', value: 'English' },
                                { label: 'Hindi', value: 'Hindi' },
                                { label: 'Telugu', value: 'Telugu' }
                            ]} />
                        </Form.Item>
                        <Form.Item
                            label="Purpose"
                            name="purpose"
                            initialValue="Other"
                        >
                            <Select options={[
                                { label: 'UPSC Preparation', value: 'UPSC' },
                                { label: 'Office', value: 'Office' },
                                { label: 'Gym', value: 'Gym' },
                                { label: 'Night Shift', value: 'Night shift' },
                                { label: 'Other', value: 'Other' }
                            ]} />
                        </Form.Item>
                        <Button type="primary" htmlType="submit" loading={loading} block>
                            Register
                        </Button>
                    </Form>
                ) : step === 2 ? (
                    <div>
                        <p style={{ textAlign: 'center', marginBottom: '20px', color: '#666' }}>
                            ✉️ Enter the 6-digit OTP sent to<br /><strong>{email}</strong>
                        </p>
                        <Form onFinish={(values) => onVerifyOTP(values.otp)} layout="vertical">
                            <Form.Item
                                label="OTP Code"
                                name="otp"
                                rules={[{ required: true, len: 6, message: 'OTP must be 6 digits' }]}
                            >
                                <Input 
                                    placeholder="000000" 
                                    maxLength="6"
                                    style={{ fontSize: '24px', letterSpacing: '10px', textAlign: 'center' }}
                                />
                            </Form.Item>
                            <Button type="primary" htmlType="submit" loading={loading} block size="large">
                                Verify OTP
                            </Button>
                            <Button 
                                type="default" 
                                block 
                                style={{ marginTop: '10px' }}
                                onClick={() => setStep(1)}
                            >
                                Back to Register
                            </Button>
                        </Form>
                        <p style={{ textAlign: 'center', fontSize: '12px', marginTop: '15px', color: '#999' }}>
                            Didn't receive OTP? Check your spam folder or register again.
                        </p>
                    </div>
                ) : (
                    <Result
                        status="success"
                        title="Email Verified Successfully!"
                        subTitle="Your account has been created. You can now login with your credentials."
                        extra={
                            <Button type="primary" size="large" onClick={goToLogin}>
                                Go to Login
                            </Button>
                        }
                        style={{ paddingTop: '20px' }}
                    />
                )}
            </div>
        </div>
    );
};

export default Register;
