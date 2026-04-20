export default function JobCard({ job, onApply }) {
  return (
    <div>
      <h3>{job.title}</h3>
      <button onClick={() => onApply(job.id)}>Apply</button>
    </div>
  );
}