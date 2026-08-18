type RuntimeErrorOptions = {
  mechanism?: "manual" | "onerror" | "unhandledrejection" | "react_error_boundary";
  handled?: boolean;
  severity?: "error" | "warning" | "info";
};

declare global {
  interface Window {
    __runtimeErrorHandler?: (payload: {
      message: string;
      stack?: string;
      filename?: string;
      context?: Record<string, unknown>;
    }) => void;
    __runtimeEvents?: {
      captureException?: (
        error: unknown,
        context?: Record<string, unknown>,
        options?: RuntimeErrorOptions,
      ) => void;
    };
  }
}

export function reportRuntimeError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;

  const message =
    error instanceof Response
      ? `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`
      : error instanceof Error
        ? error.message
        : String(error);
  const stack = error instanceof Error ? error.stack : undefined;

  window.__runtimeEvents?.captureException?.(
    error,
    {
      source: "react_error_boundary",
      route: window.location.pathname,
      ...context,
    },
    {
      mechanism: "react_error_boundary",
      handled: false,
      severity: "error",
    },
  );

  window.__runtimeErrorHandler?.({
    message,
    ...(stack !== undefined && { stack }),
    filename: window.location.pathname,
    context,
  });
}
