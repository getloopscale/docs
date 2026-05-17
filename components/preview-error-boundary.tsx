'use client';

// PreviewErrorBoundary — class-based React error boundary used inside
// <ComponentPreview>. When an @getloopscale/ui component crashes (commonly
// because the MDX invokes it without the props it expects, e.g.
// `<AgentTimeline />` instead of `<AgentTimeline events={[…]} />`), the
// boundary catches the throw and renders an inline fallback so the rest
// of the doc page keeps rendering.
//
// Without this, a single broken preview would surface as a full-page
// "Cannot read properties of undefined …" in the React client, leaving
// the user with no usable docs at all.
//
// Error boundaries must be class components — there is no hook equivalent
// for `componentDidCatch` / `getDerivedStateFromError` in React 19.

import { Component, type ErrorInfo, type ReactNode } from 'react';

interface PreviewErrorBoundaryProps {
  name: string;
  children: ReactNode;
}

interface PreviewErrorBoundaryState {
  error: Error | null;
}

export class PreviewErrorBoundary extends Component<
  PreviewErrorBoundaryProps,
  PreviewErrorBoundaryState
> {
  state: PreviewErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): PreviewErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (typeof window !== 'undefined') {
      console.warn(
        `[ComponentPreview:${this.props.name}] render failed —`,
        error.message,
        info.componentStack,
      );
    }
  }

  render() {
    if (this.state.error) {
      return (
        <div className="flex min-h-[180px] flex-col items-center justify-center gap-2 bg-fd-background p-8 text-center">
          <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-fd-muted-foreground">
            Preview unavailable
          </p>
          <p className="max-w-md text-sm text-fd-muted-foreground">
            <code className="text-fd-primary">{this.props.name}</code> needs
            realistic props in the MDX to render.
          </p>
          <p className="max-w-md font-mono text-[10px] text-fd-muted-foreground/70">
            {this.state.error.message}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}
