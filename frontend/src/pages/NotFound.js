import React from 'react';
import { Result, Button, Layout } from 'antd';
import { Link } from 'react-router-dom';
import './NotFound.css';

const { Content } = Layout;

const NotFound = () => {
    return (
        <Layout className="notfound-layout">
            <Content className="notfound-content">
                <Result
                    status="404"
                    title="404 - Page Not Found"
                    subTitle="Sorry, the page you're looking for doesn't exist or has been moved."
                    extra={
                        <>
                            <Link to="/">
                                <Button type="primary" size="large">
                                    Go to Home
                                </Button>
                            </Link>
                            <Link to="/contact">
                                <Button size="large">
                                    Contact Support
                                </Button>
                            </Link>
                        </>
                    }
                />
            </Content>
        </Layout>
    );
};

export default NotFound;
