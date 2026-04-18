import React, { useState, useEffect, useCallback } from 'react';
import { Form, Input, Button, Card, message, Spin } from 'antd';
import { useParams, useNavigate } from 'react-router-dom';
import { bookingAPI } from '../api/client';
import './WakeupVerification.css';

const WakeupVerification = () => {
    const { bookingId } = useParams();
    const navigate = useNavigate();
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [task, setTask] = useState(null);
    const [taskType, setTaskType] = useState(null);

    const fetchWakeupTask = useCallback(async () => {
        try {
            setLoading(true);
            const response = await bookingAPI.getWakeupTask(bookingId);
            setTask(response.data.task);
            setTaskType(response.data.taskType);
        } catch (error) {
            console.error('Error fetching task:', error);
            message.error('Failed to load verification task');
            setTimeout(() => navigate('/dashboard'), 3000);
        } finally {
            setLoading(false);
        }
    }, [bookingId, navigate]);

    useEffect(() => {
        fetchWakeupTask();
    }, [fetchWakeupTask]);

    const onSubmit = async (values) => {
        setSubmitting(true);
        try {
            const response = await bookingAPI.verifyWakeupTask(bookingId, values.answer);
            
            if (response.data.isCorrect) {
                message.success(response.data.message);
                setTimeout(() => {
                    navigate('/dashboard');
                }, 2000);
            } else {
                message.warning(response.data.message);
                form.resetFields();
            }
        } catch (error) {
            message.error('Failed to verify answer');
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="wakeup-verification-container">
                <Card className="wakeup-card">
                    <Spin tip="Loading verification task..." />
                </Card>
            </div>
        );
    }

    return (
        <div className="wakeup-verification-container">
            <Card className="wakeup-card">
                <h1>🎯 Verify You Woke Up</h1>
                <p className="subtitle">Complete this task to confirm your wake-up time</p>

                <div className="task-display">
                    <h3>{task}</h3>
                </div>

                <Form
                    form={form}
                    onFinish={onSubmit}
                    layout="vertical"
                    className="verification-form"
                >
                    <Form.Item
                        label={taskType === 'math' ? 'Your Answer' : 'Enter the Date (DD/MM/YYYY)'}
                        name="answer"
                        rules={[
                            { required: true, message: 'Please provide an answer' }
                        ]}
                    >
                        <Input
                            placeholder={taskType === 'math' ? 'e.g., 42' : 'e.g., 15/03/2024'}
                            size="large"
                            autoFocus
                        />
                    </Form.Item>

                    <Button
                        type="primary"
                        htmlType="submit"
                        loading={submitting}
                        block
                        size="large"
                    >
                        Verify Answer
                    </Button>
                </Form>

                <p className="hint">
                    {taskType === 'math'
                        ? 'Solve the math problem and enter the result'
                        : 'Type today\'s date in DD/MM/YYYY format'}
                </p>
            </Card>
        </div>
    );
};

export default WakeupVerification;
