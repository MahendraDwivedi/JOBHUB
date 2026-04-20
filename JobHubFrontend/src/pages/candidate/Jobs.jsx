import { useEffect, useState } from "react";
import API from "../../services/api";

export default function Jobs() {

  const [jobs, setJobs] = useState([]);

  useEffect(() => {
    API.get("/jobs").then(res => setJobs(res.data));
  }, []);

  const apply = async (id) => {
    await API.post(`/applications/apply/${id}`);
    alert("Applied!");
  };

  return (
    <div className="p-6 grid grid-cols-3 gap-4">
      {jobs.map(job => (
        <div key={job.id} className="p-4 border rounded shadow">

          <h2 className="text-lg font-bold">{job.title}</h2>
          <p>{job.location}</p>
          <p>{job.salary}</p>

          <button
            onClick={() => apply(job.id)}
            className="mt-2 bg-blue-500 text-white px-3 py-1 rounded"
          >
            Apply
          </button>
        </div>
      ))}
    </div>
  );
}