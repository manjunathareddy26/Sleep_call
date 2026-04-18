import React, { useState, useEffect } from 'react';
import { Layout, Card, Statistic, Table, Button, message, Tabs, Row, Col } from 'antd';
import { PhoneOutlined, CheckCircleOutlined, CloseCircleOutlined, DollarOutlined } from '@ant-design/icons';
import { adminAPI } from '../api/client';
import './AdminDashboard.css';

const { Header, Content } = Layout;

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [todayCalls, setTodayCalls] = useState([]);
    const [pendingBookings, setPendingBookings] = useState([]);
    const [callLogs, setCallLogs] = useState([]);
    const [corporatePlans, setCorporatePlans] = useState([]);
    const [dailyPlans, setDailyPlans] = useState([]);
    const [revenueStats, setRevenueStats] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('1');

    useEffect(() => {
        fetchDashboardData();
        // Refresh every 30 seconds
        const interval = setInterval(fetchDashboardData, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, todayRes, pendingRes, logsRes, corporateRes, dailyRes, revenueRes] = await Promise.all([
                adminAPI.getDashboardStats(),
                adminAPI.getTodayCalls(),
                adminAPI.getPendingBookings(),
                adminAPI.getCallLogs(),
                adminAPI.getCorporatePlans(),
                adminAPI.getDailyPlans(),
                adminAPI.getRevenueStats()
            ]);

            setStats(statsRes.data);
            setTodayCalls(todayRes.data);
            setPendingBookings(pendingRes.data);
            setCallLogs(logsRes.data);
            setCorporatePlans(corporateRes.data);
            setDailyPlans(dailyRes.data);
            setRevenueStats(revenueRes.data);
        } catch (error) {
            console.error('Dashboard error:', error);
            message.error('Failed to load dashboard data');
        } finally {
            setLoading(false);
        }
    };

    const handleApproveBooking = async (bookingId) => {
        try {
            await adminAPI.approveBooking(bookingId);
            message.success('Booking approved');
            fetchDashboardData();
        } catch (error) {
            message.error('Failed to approve booking');
        }
    };

    const handleCallCompleted = async (bookingId) => {
        try {
            await adminAPI.markCallCompleted(bookingId, 120); // 2 minutes
            message.success('Call marked as completed');
            fetchDashboardData();
        } catch (error) {
            message.error('Failed to update call status');
        }
    };

    const handleCallFailed = async (bookingId) => {
        try {
            await adminAPI.markCallFailed(bookingId);
            message.success('Call marked as failed');
            fetchDashboardData();
        } catch (error) {
            message.error('Failed to update call status');
        }
    };

    const handleUpdateCorporateStatus = async (planId, status) => {
        try {
            await adminAPI.updateCorporatePlanStatus(planId, status);
            message.success(`Corporate plan ${status}`);
            fetchDashboardData();
        } catch (error) {
            message.error('Failed to update corporate plan');
        }
    };

    const todayCallsColumns = [
        { title: 'Time', dataIndex: 'wake_up_time', key: 'time' },
        { title: 'Name', dataIndex: 'name', key: 'name' },
        { title: 'Phone', dataIndex: 'phone', key: 'phone' },
        { title: 'Style', dataIndex: 'call_style', key: 'style' },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <span>
                    <Button 
                        type="primary" 
                        size="small" 
                        onClick={() => handleCallCompleted(record.id)}
                        style={{ marginRight: '10px' }}
                    >
                        ✓ Done
                    </Button>
                    <Button 
                        type="danger" 
                        size="small"
                        onClick={() => handleCallFailed(record.id)}
                    >
                        ✗ Failed
                    </Button>
                </span>
            )
        }
    ];

    const pendingBookingsColumns = [
        { title: 'Date', dataIndex: 'date', key: 'date' },
        { title: 'Name', dataIndex: 'name', key: 'name' },
        { title: 'Phone', dataIndex: 'phone', key: 'phone' },
        { title: 'Time', dataIndex: 'wake_up_time', key: 'time' },
        { title: 'Language', dataIndex: 'language', key: 'language' },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <Button 
                    type="primary"
                    onClick={() => handleApproveBooking(record.id)}
                >
                    Approve
                </Button>
            )
        }
    ];

    const callLogsColumns = [
        { title: 'Time', dataIndex: 'call_start_time', key: 'time' },
        { title: 'Name', dataIndex: 'name', key: 'name' },
        { title: 'Duration (sec)', dataIndex: 'call_duration', key: 'duration' },
        { title: 'Status', dataIndex: 'call_status', key: 'status' }
    ];

    const corporatePlansColumns = [
        { title: 'Company', dataIndex: 'company_name', key: 'company' },
        { title: 'Contact', dataIndex: 'contact_email', key: 'contact' },
        { title: 'Employees', dataIndex: 'employee_count', key: 'employees' },
        { title: 'Frequency', dataIndex: 'call_frequency', key: 'frequency' },
        { title: 'Status', dataIndex: 'status', key: 'status' },
        {
            title: 'Action',
            key: 'action',
            render: (_, record) => (
                <span>
                    {record.status === 'Pending' && (
                        <>
                            <Button 
                                type="primary"
                                size="small"
                                onClick={() => handleUpdateCorporateStatus(record.id, 'Approved')}
                                style={{ marginRight: '5px' }}
                            >
                                Approve
                            </Button>
                            <Button 
                                type="danger"
                                size="small"
                                onClick={() => handleUpdateCorporateStatus(record.id, 'Rejected')}
                            >
                                Reject
                            </Button>
                        </>
                    )}
                    {record.status === 'Approved' && (
                        <Button 
                            type="primary"
                            size="small"
                            onClick={() => handleUpdateCorporateStatus(record.id, 'Active')}
                        >
                            Activate
                        </Button>
                    )}
                </span>
            )
        }
    ];

    const dailyPlansColumns = [
        { title: 'User', dataIndex: 'name', key: 'name' },
        { title: 'Plan', dataIndex: 'plan_type', key: 'plan' },
        { title: 'Start Date', dataIndex: 'start_date', key: 'start' },
        { title: 'End Date', dataIndex: 'end_date', key: 'end' },
        { title: 'Completed', dataIndex: 'completed_calls', key: 'completed' },
        { title: 'Total', dataIndex: 'total_calls', key: 'total' },
        { title: 'Status', dataIndex: 'status', key: 'status' }
    ];

    return (
        <Layout className="admin-layout">
            <Header className="admin-header">
                <h2 style={{ color: 'white', margin: 0 }}>SleepCall Admin Dashboard</h2>
            </Header>
            
            <Layout>
                <Content style={{ padding: '20px' }}>
                    {/* Statistics Cards */}
                    {stats && (
                        <Row gutter={16} style={{ marginBottom: '30px' }}>
                            <Col xs={24} sm={12} md={6}>
                                <Card>
                                    <Statistic
                                        title="Today's Calls"
                                        value={stats.today?.total_calls || 0}
                                        prefix={<PhoneOutlined />}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Card>
                                    <Statistic
                                        title="Completed"
                                        value={stats.today?.completed_calls || 0}
                                        prefix={<CheckCircleOutlined style={{ color: 'green' }} />}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Card>
                                    <Statistic
                                        title="Failed"
                                        value={stats.today?.failed_calls || 0}
                                        prefix={<CloseCircleOutlined style={{ color: 'red' }} />}
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12} md={6}>
                                <Card>
                                    <Statistic
                                        title="Today's Revenue"
                                        value={stats.today?.today_revenue || 0}
                                        prefix={<DollarOutlined />}
                                        suffix="₹"
                                    />
                                </Card>
                            </Col>
                        </Row>
                    )}

                    {/* Weekly and Monthly Stats */}
                    {stats && (
                        <Row gutter={16} style={{ marginBottom: '30px' }}>
                            <Col xs={24} sm={12}>
                                <Card>
                                    <Statistic
                                        title="Weekly Revenue"
                                        value={stats.weekly?.weekly_revenue || 0}
                                        suffix="₹"
                                    />
                                </Card>
                            </Col>
                            <Col xs={24} sm={12}>
                                <Card>
                                    <Statistic
                                        title="Monthly Revenue"
                                        value={stats.monthly?.monthly_revenue || 0}
                                        suffix="₹"
                                    />
                                </Card>
                            </Col>
                        </Row>
                    )}

                    {/* Tabs for different views */}
                    <Tabs
                        activeKey={activeTab}
                        onChange={setActiveTab}
                        items={[
                            {
                                key: '1',
                                label: "Today's Calls",
                                children: (
                                    <Card loading={loading}>
                                        <Table
                                            columns={todayCallsColumns}
                                            dataSource={todayCalls}
                                            rowKey="id"
                                            pagination={{ pageSize: 20 }}
                                        />
                                    </Card>
                                )
                            },
                            {
                                key: '2',
                                label: 'Pending Approvals',
                                children: (
                                    <Card loading={loading}>
                                        <Table
                                            columns={pendingBookingsColumns}
                                            dataSource={pendingBookings}
                                            rowKey="id"
                                            pagination={{ pageSize: 20 }}
                                        />
                                    </Card>
                                )
                            },
                            {
                                key: '3',
                                label: 'Call Logs',
                                children: (
                                    <Card loading={loading}>
                                        <Table
                                            columns={callLogsColumns}
                                            dataSource={callLogs}
                                            rowKey="id"
                                            pagination={{ pageSize: 20 }}
                                        />
                                    </Card>
                                )
                            },
                            {
                                key: '4',
                                label: 'Corporate Plans',
                                children: (
                                    <Card loading={loading}>
                                        <Table
                                            columns={corporatePlansColumns}
                                            dataSource={corporatePlans}
                                            rowKey="id"
                                            pagination={{ pageSize: 20 }}
                                        />
                                    </Card>
                                )
                            },
                            {
                                key: '5',
                                label: 'Daily Plans',
                                children: (
                                    <Card loading={loading}>
                                        <Table
                                            columns={dailyPlansColumns}
                                            dataSource={dailyPlans}
                                            rowKey="id"
                                            pagination={{ pageSize: 20 }}
                                        />
                                    </Card>
                                )
                            },
                            {
                                key: '6',
                                label: 'Revenue Analytics',
                                children: (
                                    <Card loading={loading}>
                                        {revenueStats && (
                                            <Row gutter={16}>
                                                <Col xs={24} sm={12} md={6}>
                                                    <Card>
                                                        <Statistic
                                                            title="Today's Revenue"
                                                            value={revenueStats.today || 0}
                                                            suffix="₹"
                                                        />
                                                    </Card>
                                                </Col>
                                                <Col xs={24} sm={12} md={6}>
                                                    <Card>
                                                        <Statistic
                                                            title="Weekly Revenue"
                                                            value={revenueStats.weekly || 0}
                                                            suffix="₹"
                                                        />
                                                    </Card>
                                                </Col>
                                                <Col xs={24} sm={12} md={6}>
                                                    <Card>
                                                        <Statistic
                                                            title="Monthly Revenue"
                                                            value={revenueStats.monthly || 0}
                                                            suffix="₹"
                                                        />
                                                    </Card>
                                                </Col>
                                                <Col xs={24} sm={12} md={6}>
                                                    <Card>
                                                        <Statistic
                                                            title="Daily Plan Revenue"
                                                            value={revenueStats.dailyPlan || 0}
                                                            suffix="₹"
                                                        />
                                                    </Card>
                                                </Col>
                                            </Row>
                                        )}
                                    </Card>
                                )
                            }
                        ]}
                    />
                </Content>
            </Layout>
        </Layout>
    );
};

export default AdminDashboard;
