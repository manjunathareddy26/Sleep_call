import React from 'react';
import { Result, Button, Layout } from 'antd';

const { Content } = Layout;

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true, error };
    }

    componentDidCatch(error, errorInfo) {
        console.error('Error caught by boundary:', error, errorInfo);
        // You can also log to an error reporting service here
    }

    handleReset = () => {
        this.setState({ hasError: false, error: null });
        window.location.href = '/';
    };

    render() {
        if (this.state.hasError) {
            return (
                <Layout style={{ minHeight: '100vh' }}>
                    <Content style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Result
                            status="500"
                            title="Oops! Something went wrong"
                            subTitle={
                                <>
                                    <p>We encountered an unexpected error. Please try again or contact support.</p>
                                    <p style={{ fontSize: '12px', color: '#999' }}>
                                        Error: {this.state.error?.message}
                                    </p>
                                </>
                            }
                            extra={
                                <>
                                    <Button type="primary" onClick={this.handleReset}>
                                        Go Home
                                    </Button>
                                    <Button onClick={() => window.location.reload()}>
                                        Reload Page
                                    </Button>
                                </>
                            }
                        />
                    </Content>
                </Layout>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
