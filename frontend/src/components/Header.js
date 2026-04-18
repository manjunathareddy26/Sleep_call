import React, { useContext, useState } from 'react';
import { Layout, Menu, Button, Drawer } from 'antd';
import { MenuOutlined, HomeOutlined, InfoCircleOutlined, PhoneOutlined, LogoutOutlined, UserOutlined, ShoppingCartOutlined } from '@ant-design/icons';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import './Header.css';

const { Header: AntHeader } = Layout;

const Header = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { token, logout } = useContext(AuthContext);
    const [drawerVisible, setDrawerVisible] = useState(false);

    const isAdmin = location.pathname.includes('/admin');

    const handleLogout = () => {
        logout();
        navigate('/');
        setDrawerVisible(false);
    };

    const menuItems = [
        {
            key: 'home',
            icon: <HomeOutlined />,
            label: <Link to="/">Home</Link>,
        },
        {
            key: 'about',
            icon: <InfoCircleOutlined />,
            label: <Link to="/about">About Us</Link>,
        },
        {
            key: 'contact',
            icon: <PhoneOutlined />,
            label: <Link to="/contact">Contact Us</Link>,
        },
        ...(token && !isAdmin ? [
            {
                key: 'dashboard',
                icon: <UserOutlined />,
                label: <Link to="/dashboard">Dashboard</Link>,
            },
            {
                key: 'book',
                icon: <ShoppingCartOutlined />,
                label: <Link to="/book">Book Now</Link>,
            },
        ] : []),
    ];

    const mobileMenuItems = [...menuItems];
    if (token) {
        mobileMenuItems.push({
            key: 'logout',
            icon: <LogoutOutlined />,
            label: 'Logout',
            onClick: handleLogout,
        });
    } else if (!isAdmin) {
        mobileMenuItems.push({
            key: 'login',
            label: <Link to="/login">Login</Link>,
        });
    }

    return (
        <>
            <AntHeader className="app-header">
                <div className="header-container">
                    <div className="logo-section">
                        <Link to="/" className="logo-link">
                            <h1 className="logo">☎️ SleepCall</h1>
                        </Link>
                    </div>

                    {/* Desktop Navigation */}
                    <div className="desktop-menu">
                        <Menu
                            theme="dark"
                            mode="horizontal"
                            selectedKeys={[location.pathname.split('/')[1] || 'home']}
                            items={menuItems}
                            style={{ flex: 1, minWidth: 0 }}
                        />
                    </div>

                    {/* Desktop Button Section */}
                    <div className="desktop-buttons">
                        {token ? (
                            <Button
                                type="primary"
                                danger
                                icon={<LogoutOutlined />}
                                onClick={handleLogout}
                            >
                                Logout
                            </Button>
                        ) : !isAdmin && location.pathname !== '/login' && location.pathname !== '/register' && location.pathname !== '/admin-login' ? (
                            <>
                                <Link to="/login">
                                    <Button type="default">Login</Button>
                                </Link>
                                <Link to="/register">
                                    <Button type="primary">Sign Up</Button>
                                </Link>
                                <Link to="/admin-login">
                                    <Button type="dashed" style={{ marginLeft: '10px' }}>Admin</Button>
                                </Link>
                            </>
                        ) : location.pathname === '/admin-login' ? (
                            <Link to="/">
                                <Button type="default">Home</Button>
                            </Link>
                        ) : null}
                    </div>

                    {/* Mobile Menu Button */}
                    <div className="mobile-menu-button">
                        <Button
                            type="text"
                            icon={<MenuOutlined style={{ fontSize: '20px', color: '#fff' }} />}
                            onClick={() => setDrawerVisible(true)}
                        />
                    </div>
                </div>
            </AntHeader>

            {/* Mobile Drawer Menu */}
            <Drawer
                placement="right"
                onClose={() => setDrawerVisible(false)}
                open={drawerVisible}
                width={280}
                title="Menu"
            >
                <Menu
                    mode="vertical"
                    items={mobileMenuItems}
                    onClick={() => setDrawerVisible(false)}
                />
            </Drawer>
        </>
    );
};

export default Header;
