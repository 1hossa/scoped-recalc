export function ResultSummary({
  total,
  datasetSize,
  updating,
  inputMs,
  commitMs,
}: {
  total: number;
  datasetSize: number;
  updating: boolean;
  inputMs: number | null;
  commitMs: number | null;
}) {
  return (
    <p className="summary" aria-live="polite">
      Showing {total.toLocaleString()} of {datasetSize.toLocaleString()}
      {updating ? " · updating" : ""}
      {inputMs !== null ? ` · input ${inputMs} ms` : ""}
      {commitMs !== null ? ` · results ${commitMs} ms` : ""}
    </p>
  );
}
