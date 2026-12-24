import { Component } from 'react';
import { captureError } from '../lib/sentry.js';

/** Catches render errors so a bug shows a friendly screen instead of a blank page. */
export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    captureError(error, info);
    console.error('SplitEasy crashed:', error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="boot">
        <div className="state-panel" style={{ maxWidth: 480 }}>
          <h1 className="state-title">Something went sideways</h1>
          <p className="state-copy">
            An unexpected error stopped this page. Your groups and expenses are safe on the server.
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Reload the app
          </button>
        </div>
      </div>
    );
  }
}
