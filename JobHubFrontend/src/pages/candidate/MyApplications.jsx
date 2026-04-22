import { useState, useEffect } from 'react';
import { getMyApplications, withdrawApplication } from '../../services/applicationService';
import { useToast } from '../../hooks/useToast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function MyApplications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [withdrawing, setWithdrawing] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const data = await getMyApplications();
      console.log('Fetched applications:', JSON.stringify(data, null, 2));
      setApplications(data);
      setSelectedApp(null);
    } catch (error) {
      console.error('Fetch error:', error);
      showToast('Failed to load applications', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleWithdraw = async (applicationId, jobTitle) => {
    if (!confirm(`Are you sure you want to withdraw your application for "${jobTitle || 'this job'}"?`)) {
      return;
    }
    
    setWithdrawing(applicationId);
    try {
      await withdrawApplication(applicationId);
      setApplications(prev => prev.filter(app => app.id !== applicationId));
      showToast(`Application withdrawn for "${jobTitle || 'job'}"`, 'success');
      if (selectedApp?.id === applicationId) {
        setSelectedApp(null);
      }
    } catch (error) {
      console.error('Withdraw error:', error);
      showToast(error.response?.data?.message || 'Failed to withdraw application', 'error');
    } finally {
      setWithdrawing(null);
    }
  };

  const handleSelectApplication = (application) => {
    setSelectedApp(application);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        const cleanedDate = dateString.split('.')[0];
        const parsedDate = new Date(cleanedDate);
        if (isNaN(parsedDate.getTime())) return 'Invalid Date';
        return parsedDate.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      }
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch (error) {
      return 'Invalid Date';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'ACCEPTED': 
        return { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', icon: '✓', label: 'Accepted' };
      case 'REJECTED': 
        return { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200', icon: '✗', label: 'Rejected' };
      case 'APPLIED':
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', icon: '⏳', label: 'Applied' };
      case 'PENDING':
        return { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', icon: '⏳', label: 'Pending' };
      case 'WITHDRAWN':
        return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200', icon: '•', label: 'Withdrawn' };
      default: 
        return { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200', icon: '•', label: status };
    }
  };

  const getStatusMessage = (status) => {
    switch(status) {
      case 'ACCEPTED': 
        return 'Congratulations! Your application has been accepted. The recruiter will contact you soon.';
      case 'REJECTED': 
        return 'Unfortunately, your application was not selected for this position. Keep trying!';
      case 'APPLIED':
        return 'Your application is under review. The recruiter will update the status soon.';
      case 'PENDING':
        return 'Your application is under review. The recruiter will update the status soon.';
      case 'WITHDRAWN':
        return 'You have withdrawn this application.';
      default: 
        return 'Status update pending';
    }
  };

  // Helper function to safely get job property
  const getJobProperty = (app, property, defaultValue = 'Not Available') => {
    if (app.job && app.job[property]) {
      return app.job[property];
    }
    if (app[property]) {
      return app[property];
    }
    return defaultValue;
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <h1 className="text-3xl font-bold mb-8">My Applications</h1>
      
      {applications.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <svg className="w-24 h-24 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
          </svg>
          <p className="text-lg">You haven't applied for any jobs yet.</p>
          <p className="mt-2">Browse jobs and start your career journey!</p>
          <button 
            onClick={() => window.location.href = '/jobs'}
            className="mt-4 btn-primary"
          >
            Browse Jobs
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Applications List - Left Column */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">Your Applications ({applications.length})</h2>
            {applications.map((app) => {
              const statusStyle = getStatusColor(app.status);
              const isSelected = selectedApp?.id === app.id;
              
              // Safely get job information
              const jobTitle = app.job?.title || app.jobTitle || 'Position Not Available';
              const companyName = app.job?.recruiter?.name || app.company || 'Company Not Available';
              const location = app.job?.location || app.location || 'Location Not Available';
              
              return (
                <div
                  key={app.id}
                  onClick={() => handleSelectApplication(app)}
                  className={`bg-white rounded-xl shadow-md p-4 cursor-pointer transition-all hover:shadow-lg ${
                    isSelected ? 'ring-2 ring-blue-500 shadow-lg bg-blue-50' : ''
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <h3 className="text-lg font-semibold mb-1">{jobTitle}</h3>
                      <p className="text-gray-600 text-sm mb-1">{companyName}</p>
                      <p className="text-gray-500 text-xs mb-2">{location}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                          {statusStyle.icon} {statusStyle.label}
                        </span>
                        <span className="text-xs text-gray-500">
                          Applied: {formatDate(app.appliedAt || app.appliedDate)}
                        </span>
                      </div>
                    </div>
                    <svg 
                      className={`w-5 h-5 text-gray-400 transition-transform ${isSelected ? 'transform rotate-90' : ''}`} 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"></path>
                    </svg>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Application Details - Right Column */}
          <div>
            {selectedApp ? (
              <div className="bg-white rounded-xl shadow-md p-6 sticky top-24">
                <div className="flex justify-between items-start mb-6">
                  <h2 className="text-2xl font-bold">Application Details</h2>
                  {(selectedApp.status === 'APPLIED' || selectedApp.status === 'PENDING') && (
                    <button
                      onClick={() => handleWithdraw(selectedApp.id, selectedApp.job?.title || selectedApp.jobTitle || 'this job')}
                      disabled={withdrawing === selectedApp.id}
                      className="text-red-600 hover:text-red-700 text-sm font-medium disabled:opacity-50"
                    >
                      {withdrawing === selectedApp.id ? 'Withdrawing...' : 'Withdraw Application'}
                    </button>
                  )}
                </div>

                {/* Job Information - Check if job exists */}
                <div className="mb-6">
                  <h3 className="text-xl font-semibold mb-3">
                    {selectedApp.job?.title || selectedApp.jobTitle || 'Job Information Unavailable'}
                  </h3>
                  
                  {selectedApp.job ? (
                    <div className="space-y-2 text-gray-600">
                      <p className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"></path>
                        </svg>
                        {selectedApp.job.recruiter?.name || 'Company Name Not Available'}
                      </p>
                      <p className="flex items-center gap-2">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                        </svg>
                        {selectedApp.job.location || 'Location Not Available'}
                      </p>
                      {selectedApp.job.jobType && (
                        <p className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                          </svg>
                          {selectedApp.job.jobType}
                        </p>
                      )}
                      {selectedApp.job.salary && (
                        <p className="flex items-center gap-2">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                          </svg>
                          {selectedApp.job.salary}
                        </p>
                      )}
                    </div>
                  ) : (
                    <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                      <div className="flex items-center gap-3">
                        <svg className="w-8 h-8 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path>
                        </svg>
                        <div>
                          <p className="font-medium text-yellow-800">Job Information Not Available</p>
                          <p className="text-xs text-yellow-600">This job may have been deleted or is no longer available</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Job Description - Only if available */}
                {selectedApp.job?.description && (
                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold mb-2">Job Description</h4>
                    <p className="text-gray-700 text-sm leading-relaxed">
                      {selectedApp.job.description}
                    </p>
                  </div>
                )}

                {/* Application Status */}
                <div className="mb-6">
                  <h4 className="font-semibold mb-3">Application Status</h4>
                  <div className={`p-4 rounded-lg ${
                    selectedApp.status === 'ACCEPTED' ? 'bg-green-50 border border-green-200' :
                    selectedApp.status === 'REJECTED' ? 'bg-red-50 border border-red-200' :
                    selectedApp.status === 'WITHDRAWN' ? 'bg-gray-50 border border-gray-200' :
                    'bg-yellow-50 border border-yellow-200'
                  }`}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-3 h-3 rounded-full ${
                        selectedApp.status === 'ACCEPTED' ? 'bg-green-500' :
                        selectedApp.status === 'REJECTED' ? 'bg-red-500' :
                        selectedApp.status === 'WITHDRAWN' ? 'bg-gray-500' :
                        'bg-yellow-500'
                      }`}></div>
                      <span className="font-semibold">
                        Status: {selectedApp.status === 'APPLIED' ? 'PENDING' : selectedApp.status}
                      </span>
                    </div>
                    <p className="text-gray-700 text-sm">
                      {getStatusMessage(selectedApp.status)}
                    </p>
                    {selectedApp.message && (
                      <div className="mt-3 p-3 bg-white rounded border border-gray-200">
                        <p className="text-sm text-gray-600">
                          <span className="font-semibold">Recruiter's Note:</span> {selectedApp.message}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Timeline */}
                <div className="mb-6">
                  <h4 className="font-semibold mb-3">Application Timeline</h4>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-2 h-2 mt-2 rounded-full bg-blue-500"></div>
                      <div>
                        <p className="text-sm font-medium">Application Submitted</p>
                        <p className="text-xs text-gray-500">{formatDate(selectedApp.appliedAt || selectedApp.appliedDate)}</p>
                      </div>
                    </div>
                    {selectedApp.status === 'WITHDRAWN' && (
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 mt-2 rounded-full bg-gray-500"></div>
                        <div>
                          <p className="text-sm font-medium">Application Withdrawn</p>
                          <p className="text-xs text-gray-500">You withdrew this application</p>
                        </div>
                      </div>
                    )}
                    {(selectedApp.status === 'ACCEPTED' || selectedApp.status === 'REJECTED') && (
                      <div className="flex items-start gap-3">
                        <div className={`w-2 h-2 mt-2 rounded-full ${
                          selectedApp.status === 'ACCEPTED' ? 'bg-green-500' : 'bg-red-500'
                        }`}></div>
                        <div>
                          <p className="text-sm font-medium">Application {selectedApp.status}</p>
                          <p className="text-xs text-gray-500">Final decision made</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-6 pt-4 border-t border-gray-200 flex gap-3">
                  <button
                    onClick={() => window.location.href = '/jobs'}
                    className="btn-secondary flex-1"
                  >
                    Browse More Jobs
                  </button>
                </div>
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md p-12 text-center text-gray-500 sticky top-24">
                <svg className="w-20 h-20 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                </svg>
                <p className="text-lg font-medium">No Application Selected</p>
                <p className="text-sm mt-2">Click on any application from the list to view full details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}