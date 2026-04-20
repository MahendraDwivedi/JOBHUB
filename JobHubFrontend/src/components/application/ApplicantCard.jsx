export default function ApplicantCard({ app, onUpdate }) {
  return (
    <div>
      <p>{app.candidate.email}</p>

      <button onClick={() => onUpdate(app.id, "ACCEPTED")}>
        Accept
      </button>

      <button onClick={() => onUpdate(app.id, "REJECTED")}>
        Reject
      </button>
    </div>
  );
}