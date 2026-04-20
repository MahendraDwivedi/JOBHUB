import { useState } from "react";
import API from "../../services/api";

export default function Register() {

  const [form, setForm] = useState({
    name:"",
    email:"",
    password:"",
    role:"ROLE_USER"
  });

  const submit = async (e) => {
    e.preventDefault();
    await API.post("/auth/register", form);
    alert("Registered");
  };

  return (
    <form onSubmit={submit}>
      <input placeholder="Name" onChange={e => setForm({...form, name:e.target.value})}/>
      <input placeholder="Email" onChange={e => setForm({...form, email:e.target.value})}/>
      <input type="password" onChange={e => setForm({...form, password:e.target.value})}/>

      <select onChange={e => setForm({...form, role:e.target.value})}>
        <option value="ROLE_USER">User</option>
        <option value="ROLE_RECRUITER">Recruiter</option>
      </select>

      <button>Register</button>
    </form>
  );
}