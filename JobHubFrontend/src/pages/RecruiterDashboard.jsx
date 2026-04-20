import { useEffect, useState } from "react";
import API from "../services/api";

export default function RecruiterDashboard() {

  const [jobs, setJobs] = useState([]);
  const [title, setTitle] = useState("");

  const fetchJobs = () => {
    API.get("/jobs/recruiter")
      .then(res => setJobs(res.data));
  };

  useEffect(fetchJobs, []);

  const createJob = async () => {
    await API.post("/jobs", {
      title,
      description: "Test",
      location: "India",
      salary: "10LPA",
      jobType: "Full Time",
      experienceRequired: "1 year"
    });
    fetchJobs();
  };

  return (
    <div>
      <h2>Recruiter Dashboard</h2>

      <input onChange={e => setTitle(e.target.value)} />
      <button onClick={createJob}>Create Job</button>

      {jobs.map(j => (
        <div key={j.id}>{j.title}</div>
      ))}
    </div>
  );
}