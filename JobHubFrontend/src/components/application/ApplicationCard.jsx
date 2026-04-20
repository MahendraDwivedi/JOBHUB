export default function ApplicationCard({ app }) {
  return (
    <div>
      <h3>{app.job.title}</h3>
      <p>Status: {app.status}</p>
    </div>
  );
}