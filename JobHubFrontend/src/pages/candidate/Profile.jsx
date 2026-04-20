import { useState } from "react";
import API from "../../services/api";

export default function Profile() {

  const [form, setForm] = useState({});
  const [file, setFile] = useState(null);

  const update = async () => {
    await API.post("/profile", form);
    alert("Profile updated");
  };

  const upload = async () => {
    const fd = new FormData();
    fd.append("file", file);
    await API.post("/profile/upload", fd);
    alert("Resume uploaded");
  };

  return (
    <div className="p-6 max-w-xl mx-auto">

      <h2 className="text-xl font-bold mb-4">Profile</h2>

      <input placeholder="Skills"
        className="border p-2 w-full mb-2"
        onChange={e => setForm({...form, skills: e.target.value})}
      />

      <button
        onClick={update}
        className="bg-green-500 text-white px-4 py-2 rounded"
      >
        Update Profile
      </button>

      <div className="mt-4">
        <input type="file"
          onChange={e => setFile(e.target.files[0])}
        />

        <button
          onClick={upload}
          className="bg-blue-500 text-white px-4 py-2 ml-2 rounded"
        >
          Upload Resume
        </button>
      </div>

    </div>
  );
}