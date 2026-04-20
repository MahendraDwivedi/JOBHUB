import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/common/Navbar";
import ProtectedRoute from "./components/common/ProtectedRoute";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Jobs from "./pages/candidate/Jobs";
import Profile from "./pages/candidate/Profile";
import Applications from "./pages/candidate/Applications";

import Dashboard from "./pages/recruiter/Dashboard";
import Applicants from "./pages/recruiter/Applicants";

export default function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Jobs />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/profile" element={
          <ProtectedRoute roleRequired="ROLE_USER">
            <Profile />
          </ProtectedRoute>
        } />

        <Route path="/applications" element={
          <ProtectedRoute roleRequired="ROLE_USER">
            <Applications />
          </ProtectedRoute>
        } />

        <Route path="/recruiter" element={
          <ProtectedRoute roleRequired="ROLE_RECRUITER">
            <Dashboard />
          </ProtectedRoute>
        } />

        <Route path="/applicants/:jobId" element={
          <ProtectedRoute roleRequired="ROLE_RECRUITER">
            <Applicants />
          </ProtectedRoute>
        } />
      </Routes>
    </BrowserRouter>
  );
}