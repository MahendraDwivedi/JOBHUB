import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getJobApplications, updateApplicationStatus } from '../../services/applicationService';
import { useToast } from '../../hooks/useToast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function ApplicantsPage() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(null);
  const [message, setMessage] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    fetchApplicants();
  }, [jobId]);

  const fetchApplicants = async () => {
    try {
      const data = await getJobApplications(jobId);
      console.log('Fetched applications:', data);
      setApplications(data);
      if (data.length > 0) {
        setSelectedApp(data[0]);
      }
    } catch (error) {
      console.error('Failed to load applicants:', error);
      showToast('Failed to load applicants', 'error');
    } finally {
      setLoading(false);
    }
  };

const handleStatusUpdate = async (applicationId, status, candidateName) => {
  setUpdating(applicationId);
  try {
    await updateApplicationStatus(applicationId, status, message);
    setApplications(prev => prev.map(app => 
      app.id === applicationId ? { ...app, status, message } : app
    ));
    const statusText = status === 'ACCEPTED' ? 'accepted' : 'rejected';
    showToast(`${candidateName}'s application has been ${statusText}`, 'success');
    setMessage('');
    if (selectedApp?.id === applicationId) {
      setSelectedApp(prev => ({ ...prev, status, message }));
    }
  } catch (error) {
    console.error('Failed to update status:', error);
    showToast('Failed to update application status', 'error');
  } finally {
    setUpdating(null);
  }
};

  const handleSelectApplication = (application) => {
    setSelectedApp(application);
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return 'Invalid Date';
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
    const statusMap = {
      'APPLIED': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', icon: '⏳', label: 'Applied' },
      'PENDING': { bg: 'bg-yellow-100', text: 'text-yellow-800', border: 'border-yellow-200', icon: '⏳', label: 'Pending' },
      'ACCEPTED': { bg: 'bg-green-100', text: 'text-green-800', border: 'border-green-200', icon: '✓', label: 'Accepted' },
      'REJECTED': { bg: 'bg-red-100', text: 'text-red-800', border: 'border-red-200', icon: '✗', label: 'Rejected' },
      'WITHDRAWN': { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200', icon: '•', label: 'Withdrawn' }
    };
    return statusMap[status] || { bg: 'bg-gray-100', text: 'text-gray-800', border: 'border-gray-200', icon: '•', label: status };
  };

  const getResumeUrl = (candidate) => {
    if (!candidate) return null;
    if (candidate.resumeUrl) {
      if (candidate.resumeUrl.startsWith('http')) {
        return candidate.resumeUrl;
      }
      return `http://localhost:8080${candidate.resumeUrl}`;
    }
    return null;
  };

  const handleViewResume = (resumeUrl) => {
    if (resumeUrl) {
      window.open(resumeUrl, '_blank');
    } else {
      showToast('No resume available for this candidate', 'error');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center mb-8">
        <button 
          onClick={() => navigate('/recruiter/jobs')} 
          className="text-blue-600 hover:underline mr-4 flex items-center gap-2"
        >
          ← Back to My Jobs
        </button>
        <h1 className="text-3xl font-bold">Applicants</h1>
      </div>

      {applications.length === 0 ? (
        <div className="text-center py-12 text-gray-500">
          <p className="text-lg">No applicants have applied for this job yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Applicants List - Left Column */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold mb-4">All Applicants ({applications.length})</h2>
            {applications.map((app) => {
              const statusStyle = getStatusColor(app.status);
              const isSelected = selectedApp?.id === app.id;
              const hasResume = !!app.candidate?.resumeUrl;
              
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
                      <h3 className="text-lg font-semibold mb-1">{app.candidate?.name || 'Unknown'}</h3>
                      <p className="text-gray-600 text-sm mb-2">{app.candidate?.email}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${statusStyle.bg} ${statusStyle.text}`}>
                          {statusStyle.icon} {statusStyle.label}
                        </span>
                        <span className="text-xs text-gray-500">
                          Applied: {formatDate(app.appliedAt)}
                        </span>
                        {hasResume && (
                          <span className="text-xs bg-green-100 text-green-600 px-2 py-1 rounded-full">
                            📄 Resume uploaded
                          </span>
                        )}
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
                      onClick={() => handleStatusUpdate(selectedApp.id, 'REJECTED', selectedApp.candidate?.name)}
                      disabled={updating === selectedApp.id}
                      className="text-red-600 hover:text-red-700 text-sm font-medium"
                    >
                      Reject
                    </button>
                  )}
                </div>

                {/* Candidate Information */}
                <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                  <h3 className="text-lg font-semibold mb-3">Candidate Information</h3>
                  <div className="space-y-2">
                    <p><span className="font-medium">Name:</span> {selectedApp.candidate?.name || 'N/A'}</p>
                    <p><span className="font-medium">Email:</span> {selectedApp.candidate?.email || 'N/A'}</p>
                    <p><span className="font-medium">Applied on:</span> {formatDate(selectedApp.appliedAt)}</p>
                  </div>
                </div>

                {/* Resume Section - THIS IS THE IMPORTANT PART */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Resume/CV</h3>
                  {(() => {
                    const resumeUrl = getResumeUrl(selectedApp.candidate);
                    if (resumeUrl) {
                      return (
                        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                          <div className="flex items-center justify-between flex-wrap gap-3">
                            <div className="flex items-center gap-3">
                              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"></path>
                              </svg>
                              <div>
                                <p className="font-medium text-green-800">Resume Available</p>
                                <p className="text-xs text-green-600">Click to view candidate's resume</p>
                              </div>
                            </div>
                            <button
                              onClick={() => handleViewResume(resumeUrl)}
                              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"></path>
                              </svg>
                              View Resume
                            </button>
                          </div>
                        </div>
                      );
                    } else {
                      return (
                        <div className="p-4 bg-gray-50 rounded-lg border border-gray-200">
                          <div className="flex items-center gap-3">
                            <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path>
                            </svg>
                            <div>
                              <p className="text-gray-600">No resume uploaded</p>
                              <p className="text-xs text-gray-500">Candidate hasn't uploaded a resume yet</p>
                            </div>
                          </div>
                        </div>
                      );
                    }
                  })()}
                </div>

                {/* Job Details */}
                {selectedApp.job && (
                  <div className="mb-6">
                    <h3 className="text-lg font-semibold mb-3">Job Details</h3>
                    <div className="space-y-2 text-gray-700">
                      <p><span className="font-medium">Position:</span> {selectedApp.job.title || 'N/A'}</p>
                      <p><span className="font-medium">Location:</span> {selectedApp.job.location || 'N/A'}</p>
                      <p><span className="font-medium">Job Type:</span> {selectedApp.job.jobType || 'N/A'}</p>
                      <p><span className="font-medium">Salary:</span> {selectedApp.job.salary || 'N/A'}</p>
                      <p><span className="font-medium">Experience Required:</span> {selectedApp.job.experienceRequired || 'N/A'}</p>
                      <div className="mt-3 p-3 bg-gray-50 rounded">
                        <p className="font-medium mb-1">Description:</p>
                        <p className="text-sm">{selectedApp.job.description || 'No description available'}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Application Status */}
                <div className="mb-6">
                  <h3 className="text-lg font-semibold mb-3">Application Status</h3>
                  <div className={`p-4 rounded-lg ${
                    selectedApp.status === 'ACCEPTED' ? 'bg-green-50 border border-green-200' :
                    selectedApp.status === 'REJECTED' ? 'bg-red-50 border border-red-200' :
                    'bg-yellow-50 border border-yellow-200'
                  }`}>
                    <div className="flex items-center gap-3 mb-2">
                      <div className={`w-3 h-3 rounded-full ${
                        selectedApp.status === 'ACCEPTED' ? 'bg-green-500' :
                        selectedApp.status === 'REJECTED' ? 'bg-red-500' :
                        'bg-yellow-500'
                      }`}></div>
                      <span className="font-semibold">
                        Status: {selectedApp.status === 'APPLIED' ? 'PENDING' : selectedApp.status}
                      </span>
                    </div>
                    {selectedApp.message && (
                      <div className="mt-3 p-3 bg-white rounded border border-gray-200">
                        <p className="text-sm text-gray-700">
                          <span className="font-medium">Message from Recruiter:</span> {selectedApp.message}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Action Buttons for Pending Applications */}
                {(selectedApp.status === 'APPLIED' || selectedApp.status === 'PENDING') && (
                  <div className="mt-6 pt-4 border-t border-gray-200">
                    <div className="mb-4">
                      <label className="block text-gray-700 mb-2">Message to Candidate (Optional)</label>
                      <textarea
                        placeholder="Add a message for the candidate..."
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        className="input-field text-sm"
                        rows="3"
                      />
                    </div>
                    <div className="flex gap-3">
                      <button
                        onClick={() => handleStatusUpdate(selectedApp.id, 'ACCEPTED', selectedApp.candidate?.name)}
                        disabled={updating === selectedApp.id}
                        className="flex-1 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                      >
                        {updating === selectedApp.id ? 'Processing...' : '✓ Accept Application'}
                      </button>
                      <button
                        onClick={() => handleStatusUpdate(selectedApp.id, 'REJECTED', selectedApp.candidate?.name)}
                        disabled={updating === selectedApp.id}
                        className="flex-1 bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 disabled:opacity-50 transition-colors"
                      >
                        {updating === selectedApp.id ? 'Processing...' : '✗ Reject Application'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="bg-white rounded-xl shadow-md p-12 text-center text-gray-500 sticky top-24">
                <p className="text-lg">Select an applicant to view details</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}