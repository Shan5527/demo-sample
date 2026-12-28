import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    let readable = 'An unexpected error occurred while loading Omni Residency.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        readable = parsed.error.includes('Missing or insufficient permissions')
          ? 'Your session could not access this reservation record. Please sign in again and retry.'
          : parsed.error;
      }
    } catch {
      if (error.message) readable = error.message;
    }
    return { hasError: true, message: readable };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F8F7F4] text-[#181816] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#DDD7CD] bg-white p-10 text-center">
            <p className="text-xs tracking-wide text-[#8C6F3D] mb-3">Omni Residency</p>
            <h1 className="font-serif text-3xl text-[#181816] mb-4">
              Momentary Interruption
            </h1>
            <p className="text-sm text-[#5C5A55] leading-relaxed mb-8">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-[#181816] text-[#F8F7F4] text-sm font-medium hover:bg-[#8C6F3D] transition-colors cursor-pointer"
            >
              Reload Residence
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
