import type { useJob } from "@/workers/useJob";
export function JobStatus({ job }: { job: ReturnType<typeof useJob> }) {
  return (
    <>
      {job.busy && (
        <div className="actions" role="status">
          <progress
            aria-label="Batch progress"
            max={1}
            value={job.progress ?? 0}
          />
          {Math.floor((job.progress ?? 0) * 100)}%
          <button type="button" onClick={() => job.cancel()}>
            Cancel
          </button>
        </div>
      )}
      {job.error && (
        <p role="alert" className="error">
          {job.error}
        </p>
      )}
    </>
  );
}
