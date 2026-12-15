import { Component } from "react";

// Catches a render error in any screen and shows something readable instead of
// a blank page.
export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled UI error:", error, info);
  }

  handleReset = () => {
    this.setState({ error: null });
  };

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;

    return (
      <div style={{ padding: "2rem", color: "#ffb3c2" }}>
        <h2 style={{ color: "#fff" }}>Something went wrong</h2>
        <p>{error.message}</p>
        <button type="button" className="btn btn-outline-light" onClick={this.handleReset}>
          Try again
        </button>
      </div>
    );
  }
}
