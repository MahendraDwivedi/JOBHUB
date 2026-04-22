import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getRecruiterJobs, deleteJob } from '../../services/jobService';
import { useToast } from '../../hooks/useToast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function MyJobs() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const data = await getRecruiterJobs();
      setJobs(data);
    } catch (error) {
      showToast('Failed to load jobs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (jobId, jobTitle) => {
    if (!confirm(`Are you sure you want to delete "${jobTitle}"? This will also delete all applications for this job.`)) {
      return;
    }
    
    setDeleting(jobId);
    try {
      await deleteJob(jobId);
      setJobs(prev => prev.filter(job => job.id !== jobId));
      showToast(`"${jobTitle}" has been deleted successfully`, 'success');
    } catch (error) {
      console.error('Delete error:', error);
      const errorMessage = error.response?.data?.message || error.response?.data || 'Failed to delete job';
      showToast(errorMessage, 'error');
    } finally {
      setDeleting(null);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">My Jobs</h1>
      {jobs.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <svg className="w-24 h-24 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
          </svg>
          <p className="text-lg">You haven't posted any jobs yet.</p>
          <p className="mt-2">Click "Post New Job" from the dashboard to get started.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {jobs.map((job) => (
            <div key={job.id} className="card">
              <div className="flex justify-between items-start flex-wrap gap-4">
                <div className="flex-1">
                  <h2 className="text-xl font-semibold mb-2">{job.title}</h2>
                  <p className="text-gray-600 mb-2">{job.company || job.recruiter?.name} • {job.location}</p>
                  <p className="text-gray-700 mb-4 line-clamp-2">{job.description}</p>
                  <div className="flex flex-wrap gap-2 mb-3">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">{job.jobType}</span>
                    {job.salary && (
                      <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">{job.salary}</span>
                    )}
                    {job.vacancies && (
                      <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">
                        🎯 {job.vacancies} vacanc{job.vacancies > 1 ? 'ies' : 'y'}
                      </span>
                    )}
                  </div>
                  {job.applicationDeadline && (
                    <p className="text-xs text-gray-500 mb-3">
                      📅 Deadline: {new Date(job.applicationDeadline).toLocaleDateString()}
                    </p>
                  )}
                  <Link 
                    to={`/recruiter/jobs/${job.id}/applicants`}
                    className="text-blue-600 hover:underline inline-flex items-center gap-1"
                  >
                    View Applicants →
                  </Link>
                </div>
                <button
                  onClick={() => handleDelete(job.id, job.title)}
                  disabled={deleting === job.id}
                  className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                    deleting === job.id
                      ? 'bg-red-400 text-white cursor-wait'
                      : 'bg-red-600 text-white hover:bg-red-700'
                  }`}
                >
                  {deleting === job.id ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}