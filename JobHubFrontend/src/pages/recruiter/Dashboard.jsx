import { useEffect, useState } from "react";
import API from "../../services/api";
import { Link } from "react-router-dom";

export default function Dashboard() {

  const [jobs, setJobs] = useState([]);
  const [title, setTitle] = useState("");

  const fetchJobs = () => {
    API.get("/jobs/recruiter").then(res => setJobs(res.data));
  };

  useEffect(fetchJobs, []);

  const create = async () => {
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
    <div className="p-6">

      <h2 className="text-xl font-bold mb-4">Recruiter Dashboard</h2>

      <div className="flex gap-2 mb-4">
        <input
          className="border p-2"
          placeholder="Job Title"
          onChange={e => setTitle(e.target.value)}
        />
        <button
          onClick={create}
          className="bg-green-500 text-white px-4"
        >
          Create
        </button>
      </div>

      {jobs.map(j => (
        <div key={j.id} className="border p-4 mb-2 rounded">

          <h3>{j.title}</h3>

          <Link
            to={`/applicants/${j.id}`}
            className="text-blue-500"
          >
            View Applicants
          </Link>

        </div>
      ))}
    </div>
  );
}