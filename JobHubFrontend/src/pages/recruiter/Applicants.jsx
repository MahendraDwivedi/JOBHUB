import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import API from "../../services/api";

export default function Applicants() {

  const { jobId } = useParams();
  const [apps, setApps] = useState([]);

  useEffect(() => {
    API.get(`/applications/job/${jobId}`).then(res => setApps(res.data));
  }, []);

  const update = async (id, status) => {
    await API.put(`/applications/${id}?status=${status}&message=Updated`);
    alert("Updated");
  };

  return (
    <div className="p-6">

      <h2 className="text-xl font-bold mb-4">Applicants</h2>

      {apps.map(app => (
        <div key={app.id} className="border p-4 mb-2 rounded">

          <p>{app.candidate.email}</p>

          <button
            onClick={() => update(app.id,"ACCEPTED")}
            className="bg-green-500 text-white px-3 mr-2"
          >
            Accept
          </button>

          <button
            onClick={() => update(app.id,"REJECTED")}
            className="bg-red-500 text-white px-3"
          >
            Reject
          </button>

        </div>
      ))}
    </div>
  );
}