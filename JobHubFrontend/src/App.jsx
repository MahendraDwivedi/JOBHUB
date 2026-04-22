import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Layout from './components/Layout';
import PrivateRoute from './components/PrivateRoute';
import Login from './pages/Login';
import Register from './pages/Register';
import CandidateDashboard from './pages/candidate/CandidateDashboard';
import JobListing from './pages/candidate/JobListing';
import JobDetails from './pages/candidate/JobDetails'; // Add this import
import MyApplications from './pages/candidate/MyApplications';
import Profile from './pages/candidate/Profile';
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard';
import MyJobs from './pages/recruiter/MyJobs';
import ApplicantsPage from './pages/recruiter/ApplicantsPage';

function App() {
  return (
    <Router>
      <AuthProvider>
        <Layout>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            
            {/* Candidate Routes */}
            <Route element={<PrivateRoute allowedRoles={['USER']} />}>
              <Route path="/candidate/dashboard" element={<CandidateDashboard />} />
              <Route path="/jobs" element={<JobListing />} />
              <Route path="/jobs/:jobId" element={<JobDetails />} /> {/* Add this route */}
              <Route path="/applications" element={<MyApplications />} />
              <Route path="/profile" element={<Profile />} />
            </Route>
            
            {/* Recruiter Routes */}
            <Route element={<PrivateRoute allowedRoles={['RECRUITER']} />}>
              <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
              <Route path="/recruiter/jobs" element={<MyJobs />} />
              <Route path="/recruiter/jobs/:jobId/applicants" element={<ApplicantsPage />} />
            </Route>
            
            {/* Default redirect */}
            <Route path="/" element={<Navigate to="/jobs" replace />} />
            <Route path="*" element={<Navigate to="/jobs" replace />} />
          </Routes>
        </Layout>
      </AuthProvider>
    </Router>
  );
}

export default App;