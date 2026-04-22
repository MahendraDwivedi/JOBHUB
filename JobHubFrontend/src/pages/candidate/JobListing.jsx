import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllJobs } from '../../services/jobService';
import { applyForJob, getMyApplications } from '../../services/applicationService';
import { useToast } from '../../hooks/useToast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function JobListing() {
  const navigate = useNavigate();
  const [jobs, setJobs] = useState([]);
  const [appliedJobs, setAppliedJobs] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const { showToast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [jobsData, applicationsData] = await Promise.all([
        getAllJobs(),
        getMyApplications(),
      ]);
      setJobs(jobsData);
      const appliedSet = new Set(applicationsData.map(app => app.job?.id || app.jobId));
      setAppliedJobs(appliedSet);
    } catch (error) {
      showToast('Failed to load jobs', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (jobId, jobTitle, e) => {
  e.stopPropagation();
  
  if (appliedJobs.has(jobId)) {
    showToast(`You have already applied for "${jobTitle}"`, 'info');
    return;
  }
  
  setApplying(jobId);
  try {
    await applyForJob(jobId);
    setAppliedJobs(prev => new Set(prev).add(jobId));
    showToast(`Successfully applied for "${jobTitle}"! Good luck!`, 'success');
  } catch (error) {
    const errorMessage = error.response?.data?.message || 'Failed to apply for job';
    if (error.response?.status === 400 && errorMessage.includes('already applied')) {
      showToast(`You have already applied for "${jobTitle}"`, 'info');
      setAppliedJobs(prev => new Set(prev).add(jobId));
    } else if (error.response?.status === 401) {
      showToast('Please login to apply for jobs', 'warning');
    } else {
      showToast(errorMessage, 'error');
    }
  } finally {
    setApplying(null);
  }
};

  const handleJobClick = (jobId) => {
    navigate(`/jobs/${jobId}`);
  };

  const isDeadlinePassed = (deadline) => {
    if (!deadline) return false;
    return new Date(deadline) < new Date();
  };

  const formatDeadline = (deadline) => {
    if (!deadline) return 'Not specified';
    const date = new Date(deadline);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const filteredJobs = jobs.filter(job =>
    job.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.company?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    job.recruiter?.name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">Browse Jobs</h1>
      
      <div className="mb-6">
        <div className="relative">
          <svg className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
          </svg>
          <input
            type="text"
            placeholder="Search jobs by title, company, or location..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="input-field pl-10"
          />
        </div>
      </div>
      
      <p className="text-gray-600 mb-4">Found {filteredJobs.length} job{filteredJobs.length !== 1 ? 's' : ''}</p>
      
      <div className="grid grid-cols-1 gap-6">
        {filteredJobs.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <svg className="w-24 h-24 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
            </svg>
            <p className="text-lg">No jobs found</p>
            {searchTerm && <p className="mt-2">Try adjusting your search terms</p>}
          </div>
        ) : (
          filteredJobs.map((job) => {
            const isApplied = appliedJobs.has(job.id);
            const isApplying = applying === job.id;
            const deadlinePassed = isDeadlinePassed(job.applicationDeadline);
            
            return (
              <div 
                key={job.id} 
                onClick={() => !deadlinePassed && handleJobClick(job.id)}
                className={`card cursor-pointer hover:shadow-lg transition-all hover:scale-[1.02] ${deadlinePassed ? 'opacity-60' : ''}`}
              >
                <div className="flex justify-between items-start flex-wrap gap-4">
                  <div className="flex-1">
                    <h2 className="text-xl font-semibold mb-2 hover:text-blue-600 transition-colors">
                      {job.title}
                    </h2>
                    <p className="text-gray-600 mb-2">
                      {job.company || job.recruiter?.name || 'Company'} • {job.location || 'Location not specified'}
                    </p>
                    <p className="text-gray-700 mb-4 line-clamp-2">
                      {job.description || 'No description available'}
                    </p>
                    <div className="flex flex-wrap gap-2 mb-2">
                      <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-sm">
                        {job.jobType || job.type || 'FULL_TIME'}
                      </span>
                      {job.salary && (
                        <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                          {job.salary}
                        </span>
                      )}
                      {job.experienceRequired && (
                        <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-sm">
                          {job.experienceRequired}
                        </span>
                      )}
                      {job.vacancies && (
                        <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-sm">
                          🎯 {job.vacancies} vacancy{job.vacancies > 1 ? 'ies' : ''}
                        </span>
                      )}
                    </div>
                    {job.applicationDeadline && (
                      <p className={`text-xs mt-2 ${deadlinePassed ? 'text-red-500' : 'text-gray-500'}`}>
                        📅 {deadlinePassed ? 'Closed on' : 'Apply by'}: {formatDeadline(job.applicationDeadline)}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex flex-col items-end gap-3">
                    {deadlinePassed ? (
                      <span className="px-6 py-2 bg-red-100 text-red-600 rounded-lg font-medium">
                        Closed
                      </span>
                    ) : (
                      <button
                        onClick={(e) => handleApply(job.id, job.title, e)}
                        disabled={isApplied || isApplying}
                        className={`px-6 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                          isApplied
                            ? 'bg-gray-400 text-white cursor-not-allowed'
                            : isApplying
                            ? 'bg-blue-400 text-white cursor-wait'
                            : 'bg-blue-600 text-white hover:bg-blue-700'
                        }`}
                      >
                        {isApplying 
                          ? 'Applying...' 
                          : isApplied 
                          ? '✓ Applied' 
                          : 'Apply Now'}
                      </button>
                    )}
                    <span className="text-xs text-gray-400">
                      Click to view details
                    </span>
                  </div>
                </div>
                
                {isApplied && (
                  <div className="mt-3 pt-3 border-t border-gray-100">
                    <span className="text-sm text-green-600 flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                      </svg>
                      You have applied for this position
                    </span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}