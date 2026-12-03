"use client";

import { Component, type ReactNode } from "react";

type Props = { children: ReactNode };
type State = { error: Error | null };

export class PanelBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="alert" role="alert">
          <p>{this.state.error.message}</p>
          <button
            type="button"
            onClick={() => {
              this.setState({ error: null });
            }}
          >
            Retry render
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

export function PreviewBody({ armed }: { armed: boolean }) {
  if (armed) {
    throw new Error("Preview failed to render");
  }

  return <p>Preview is healthy.</p>;
}
