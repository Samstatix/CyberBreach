import { Component, type ErrorInfo, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { hasError: boolean; errorId: string };

function makeErrorId(): string {
  return "CB-ERR-" + Math.random().toString(36).slice(2, 9).toUpperCase();
}

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, errorId: "" };

  static getDerivedStateFromError(): Partial<State> {
    return { hasError: true, errorId: makeErrorId() };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    // Do not send exception details, stack traces, user data or tokens to
    // third-party telemetry. A future first-party reporting endpoint must
    // redact and rate-limit before it is enabled.
    // Diagnostics are intentionally not exported from the browser. Add only
    // a reviewed, redacted first-party reporting channel in a future phase.
    void error;
    void info;
  }

  private recover = () => {
    this.setState({ hasError: false, errorId: "" });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <main className="cb-error-page" role="alert">
        <div className="cb-error-panel">
          <span className="cb-error-code">SYSTEM SAFEGUARD · 500</span>
          <div className="cb-error-mark" aria-hidden="true">!</div>
          <p className="cb-error-kicker">UNEXPECTED APPLICATION ERROR</p>
          <h1>We hit an unexpected error.</h1>
          <p className="cb-error-copy">
            CyberBreach stopped this screen to prevent the error from spreading.
            Your private information is not displayed here. You can try the page
            again or return to a safe starting point.
          </p>
          <p className="cb-error-reference">Reference: {this.state.errorId}</p>
          <div className="cb-error-actions">
            <button type="button" onClick={this.recover}>TRY AGAIN</button>
            <a href="/">RETURN HOME</a>
          </div>
          <p className="cb-error-foot">If this continues, contact the CyberBreach team and include the reference above.</p>
        </div>
      </main>
    );
  }
}
