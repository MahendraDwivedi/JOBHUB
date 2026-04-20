import { Link } from "react-router-dom";
import { useContext } from "react";
import { AuthContext } from "../../context/AuthContext";

export default function Navbar() {

  const { token, role, logout } = useContext(AuthContext);

  return (
    <nav className="flex justify-between items-center px-6 py-4 bg-gray-900 text-white">
      
      <h1 className="text-xl font-bold">JobPortal</h1>

      <div className="flex gap-4 items-center">

        <Link to="/">Jobs</Link>

        {!token && (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}

        {role === "ROLE_USER" && (
          <>
            <Link to="/profile">Profile</Link>
            <Link to="/applications">Applications</Link>
          </>
        )}

        {role === "ROLE_RECRUITER" && (
          <Link to="/recruiter">Dashboard</Link>
        )}

        {token && (
          <button
            onClick={logout}
            className="bg-red-500 px-3 py-1 rounded"
          >
            Logout
          </button>
        )}
      </div>
    </nav>
  );
}