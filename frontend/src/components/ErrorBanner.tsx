import type { ApiError } from "../api";

export function ErrorBanner({ error }: { error: ApiError }) {
  return (
    <div className="error" role="alert">
      <strong>😵 Algo salió mal:</strong> {error.message}
      {error.problem?.traceId && <small> (traceId: {error.problem.traceId})</small>}
    </div>
  );
}
