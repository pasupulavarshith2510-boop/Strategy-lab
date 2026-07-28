import { Component, type ErrorInfo, type ReactNode } from "react";

type ErrorBoundaryProps = {
  children: ReactNode;
  fallback?: ReactNode;
  resetKeys?: readonly unknown[];
  onReset?: () => void;
};

type ErrorBoundaryState = {
  hasError: boolean;
  error: Error | null;
};

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    error: null,
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(_error: Error, _errorInfo: ErrorInfo) {
    // Keep the boundary focused on rendering recovery rather than logging internals.
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps) {
    if (!this.state.hasError) {
      return;
    }

    const previousResetKeys = prevProps.resetKeys ?? [];
    const currentResetKeys = this.props.resetKeys ?? [];

    if (previousResetKeys.length !== currentResetKeys.length) {
      this.resetErrorBoundary();
      return;
    }

    const hasChanged = previousResetKeys.some(
      (key, index) => key !== currentResetKeys[index],
    );

    if (hasChanged) {
      this.resetErrorBoundary();
    }
  }

  private resetErrorBoundary = () => {
    this.setState({
      hasError: false,
      error: null,
    });

    this.props.onReset?.();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    if (this.props.fallback) {
      return this.props.fallback;
    }

    return (
      <div
        role="alert"
        className="flex min-h-screen items-center justify-center bg-background px-6 py-12 text-center"
      >
        <div className="max-w-md rounded-lg border border-border bg-card p-8 shadow-sm">
          <h1 className="text-xl font-semibold text-foreground">
            Something went wrong
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            The application hit an unexpected error. You can try refreshing or
            resetting the current view.
          </p>
          <button
            type="button"
            onClick={this.resetErrorBoundary}
            className="mt-6 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:opacity-90"
          >
            Try again
          </button>
        </div>
      </div>
    );
  }
}
