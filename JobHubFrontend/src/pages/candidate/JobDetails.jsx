import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getAllJobs } from '../../services/jobService';
import { applyForJob, getMyApplications } from '../../services/applicationService';
import { useToast } from '../../hooks/useToast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function JobDetails() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [hasApplied, setHasApplied] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchJobAndApplicationStatus();
  }, [jobId]);

  const fetchJobAndApplicationStatus = async () => {
    try {
      const jobs = await getAllJobs();
      const foundJob = jobs.find(j => j.id === parseInt(jobId));
      
      if (!foundJob) {
        showToast('Job not found', 'error');
        navigate('/jobs');
        return;
      }
      
      setJob(foundJob);
      
      try {
        const applications = await getMyApplications();
        const alreadyApplied = applications.some(app => app.job?.id === foundJob.id || app.jobId === foundJob.id);
        setHasApplied(alreadyApplied);
      } catch (error) {
        console.error('Failed to fetch applications:', error);
      }
      
    } catch (error) {
      console.error('Failed to fetch job:', error);
      showToast('Failed to load job details', 'error');
      navigate('/jobs');
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async () => {
    if (hasApplied) {
      showToast('You have already applied for this position', 'info');
      return;
    }
    
    if (isDeadlinePassed()) {
      showToast('Application deadline has passed for this position', 'error');
      return;
    }
    
    setApplying(true);
    try {
      await applyForJob(job.id);
      setHasApplied(true);
      showToast(`Successfully applied for "${job.title}"!`, 'success');
    } catch (error) {
      console.error('Failed to apply:', error);
      const errorMessage = error.response?.data?.message || 'Failed to apply for job';
      if (errorMessage.includes('already applied')) {
        setHasApplied(true);
        showToast('You have already applied for this position', 'info');
      } else {
        showToast(errorMessage, 'error');
      }
    } finally {
      setApplying(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const isDeadlinePassed = () => {
    if (!job?.applicationDeadline) return false;
    return new Date(job.applicationDeadline) < new Date();
  };

  if (loading) return <LoadingSpinner />;
  if (!job) return null;

  const deadlinePassed = isDeadlinePassed();

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <button
        onClick={() => navigate('/jobs')}
        className="mb-6 text-blue-600 hover:text-blue-700 flex items-center gap-2"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"></path>
        </svg>
        Back to Jobs
      </button>

      {/* Job Header */}
      <div className="card mb-6">
        <div className="flex justify-between items-start flex-wrap gap-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">{job.title}</h1>
            <div className="flex items-center gap-2 text-gray-600 mb-4">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
              </svg>
              {job.company || job.recruiter?.name || 'Company Name'}
            </div>
            <div className="flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                </svg>
                {job.location || 'Location not specified'}
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                </svg>
                {job.jobType || job.type || 'Full Time'}
              </span>
              {job.salary && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                  </svg>
                  {job.salary}
                </span>
              )}
              {job.experienceRequired && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-800 rounded-full text-sm">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                  </svg>
                  Exp: {job.experienceRequired}
                </span>
              )}
              {job.vacancies && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"></path>
                  </svg>
                  {job.vacancies} Vacanc{job.vacancies > 1 ? 'ies' : 'y'}
                </span>
              )}
            </div>
          </div>
          {deadlinePassed ? (
            <div className="px-6 py-3 bg-red-100 text-red-600 rounded-lg font-semibold">
              Applications Closed
            </div>
          ) : (
            <button
              onClick={handleApply}
              disabled={hasApplied || applying}
              className={`px-8 py-3 rounded-lg font-semibold transition-colors ${
                hasApplied
                  ? 'bg-gray-400 text-white cursor-not-allowed'
                  : applying
                  ? 'bg-blue-400 text-white cursor-wait'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {applying ? 'Applying...' : hasApplied ? '✓ Applied' : 'Apply Now'}
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content - Job Description */}
        <div className="lg:col-span-2">
          <div className="card mb-6">
            <h2 className="text-xl font-semibold mb-4">Job Description</h2>
            <div className="prose max-w-none">
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">
                {job.description || 'No detailed description provided.'}
              </p>
            </div>
          </div>
        </div>

        {/* Sidebar - Job Details Summary */}
        <div className="lg:col-span-1">
          {/* Job Information */}
          <div className="card mb-6">
            <h2 className="text-xl font-semibold mb-4">Job Summary</h2>
            <div className="space-y-3">
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-500">Job ID</span>
                <span className="font-medium">#{job.id}</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-500">Posted Date</span>
                <span className="font-medium">{formatDate(job.createdAt || job.postedDate)}</span>
              </div>
              {job.vacancies && (
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-500">Vacancies</span>
                  <span className="font-medium">{job.vacancies}</span>
                </div>
              )}
              {job.applicationDeadline && (
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-500">Application Deadline</span>
                  <span className={`font-medium ${deadlinePassed ? 'text-red-600' : 'text-orange-600'}`}>
                    {formatDate(job.applicationDeadline)}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center py-2 border-b">
                <span className="text-gray-500">Status</span>
                <span className={`font-medium ${deadlinePassed ? 'text-red-600' : 'text-green-600'}`}>
                  {deadlinePassed ? 'Closed' : 'Open'}
                </span>
              </div>
              {job.experienceRequired && (
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-500">Experience Required</span>
                  <span className="font-medium">{job.experienceRequired}</span>
                </div>
              )}
              {job.jobType && (
                <div className="flex justify-between items-center py-2 border-b">
                  <span className="text-gray-500">Job Type</span>
                  <span className="font-medium">{job.jobType}</span>
                </div>
              )}
              {job.salary && (
                <div className="flex justify-between items-center py-2">
                  <span className="text-gray-500">Salary</span>
                  <span className="font-medium">{job.salary}</span>
                </div>
              )}
            </div>
          </div>

          {/* Company/Recruiter Information */}
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">About the Recruiter</h2>
            <div className="space-y-3">
              <div>
                <p className="text-sm text-gray-500">Company/Recruiter Name</p>
                <p className="font-medium">{job.company || job.recruiter?.name || 'Not specified'}</p>
              </div>
              {job.recruiter?.email && (
                <div>
                  <p className="text-sm text-gray-500">Contact Email</p>
                  <p className="font-medium text-blue-600">{job.recruiter.email}</p>
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="mt-6 space-y-3">
            {!deadlinePassed && (
              <button
                onClick={handleApply}
                disabled={hasApplied || applying}
                className={`w-full py-3 rounded-lg font-semibold transition-colors ${
                  hasApplied
                    ? 'bg-gray-400 text-white cursor-not-allowed'
                    : applying
                    ? 'bg-blue-400 text-white cursor-wait'
                    : 'bg-green-600 text-white hover:bg-green-700'
                }`}
              >
                {applying ? 'Applying...' : hasApplied ? '✓ Already Applied' : 'Apply for this Job'}
              </button>
            )}
            
            <button
              onClick={() => navigate('/jobs')}
              className="w-full btn-secondary"
            >
              Browse More Jobs
            </button>
          </div>

          {/* Deadline Warning */}
          {deadlinePassed && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-sm text-red-600 text-center">
                ⚠️ Application deadline has passed. This position is no longer accepting applications.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}