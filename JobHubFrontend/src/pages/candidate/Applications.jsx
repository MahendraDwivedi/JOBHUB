import { useEffect, useState } from "react";
import API from "../../services/api";

export default function Applications() {

  const [apps, setApps] = useState([]);

  useEffect(() => {
    API.get("/applications/my").then(res => setApps(res.data));
  }, []);

  return (
    <div className="p-6">

      <h2 className="text-xl font-bold mb-4">My Applications</h2>

      {apps.map(app => (
        <div key={app.id} className="p-4 border mb-2 rounded">

          <h3 className="font-bold">{app.job.title}</h3>
          <p>Status: {app.status}</p>
          <p>{app.message}</p>

        </div>
      ))}
    </div>
  );
}