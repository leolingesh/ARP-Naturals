import React from 'react';
import { AlertCircle, RotateCcw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary caught error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          padding: '80px 24px',
          textAlign: 'center',
          backgroundColor: '#FAF7F2',
          minHeight: '60vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <AlertCircle size={52} color="#C0392B" style={{ marginBottom: 16 }} />
          <h2 style={{ fontFamily: 'Cormorant Garamond, serif', fontSize: '2.2rem', color: '#292D26', marginBottom: 12 }}>
            Something went wrong rendering this page
          </h2>
          <p style={{ color: '#5F6659', maxWidth: 520, margin: '0 auto 28px', lineHeight: 1.6 }}>
            An unexpected error occurred. You can return to the shop or refresh to resume browsing ARP Natural&apos;s products.
          </p>
          <button
            type="button"
            onClick={() => {
              this.setState({ hasError: false, error: null });
              window.location.href = '/shop';
            }}
            className="btn btn-primary"
          >
            <RotateCcw size={16} /> Return to Shop
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
