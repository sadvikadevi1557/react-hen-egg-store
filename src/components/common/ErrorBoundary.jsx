import React from "react";

// Error boundaries still have to be class components in React.
export default class ErrorBoundary extends React.Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div role="alert" className="wrap">
        This section couldn’t load.{" "}
        <button onClick={() => location.reload()}>Reload page</button>
      </div>
    );
  }
}
