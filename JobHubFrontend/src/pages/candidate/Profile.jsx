import { useState, useEffect } from 'react';
import { getProfile, updateProfile, uploadResume } from '../../services/profileService';
import { useToast } from '../../hooks/useToast';
import LoadingSpinner from '../../components/LoadingSpinner';

export default function Profile() {
  const [profile, setProfile] = useState({
    phone: '',
    skills: '',
    experience: '',
    education: '',
    linkedin: '',
    github: '',
    bio: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resumeUrl, setResumeUrl] = useState(null);
  const [hasExistingProfile, setHasExistingProfile] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const data = await getProfile();
      console.log('Fetched profile:', data);
      
      if (data.id && (data.phone || data.skills || data.experience || data.education || data.bio)) {
        setHasExistingProfile(true);
      } else {
        setHasExistingProfile(false);
      }
      
      setProfile({
        phone: data.phone || '',
        skills: data.skills || '',
        experience: data.experience || '',
        education: data.education || '',
        linkedin: data.linkedin || '',
        github: data.github || '',
        bio: data.bio || ''
      });
      setResumeUrl(data.resumeUrl || null);
    } catch (error) {
      console.error('Failed to load profile:', error);
      setHasExistingProfile(false);
      if (error.response?.status !== 500 && !error.response?.data?.message?.includes('not found')) {
        showToast('Failed to load profile', 'error');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(profile);
      if (hasExistingProfile) {
        showToast('Profile updated successfully!', 'success');
      } else {
        showToast('Profile created successfully!', 'success');
        setHasExistingProfile(true);
      }
    } catch (error) {
      console.error('Failed to save profile:', error);
      showToast(error.response?.data?.message || 'Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const allowedTypes = ['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];
    if (!allowedTypes.includes(file.type)) {
      showToast('Please upload PDF or DOC file only', 'error');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      showToast('File size should be less than 5MB', 'error');
      return;
    }
    
    setUploading(true);
    try {
      const response = await uploadResume(file);
      const resumeFullUrl = `http://localhost:8080${response.resumeUrl}`;
      setResumeUrl(resumeFullUrl);
      showToast('Resume uploaded successfully!', 'success');
    } catch (error) {
      console.error('Failed to upload resume:', error);
      showToast(error.response?.data?.message || 'Failed to upload resume', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl font-bold mb-8">My Profile</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">
              {hasExistingProfile ? 'Edit Profile' : 'Create Profile'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-gray-700 mb-2">Phone Number</label>
                <input
                  type="tel"
                  value={profile.phone}
                  onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                  className="input-field"
                  placeholder="+1 234 567 8900"
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Professional Bio</label>
                <textarea
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Brief introduction about yourself..."
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Skills (comma separated)</label>
                <input
                  type="text"
                  value={profile.skills}
                  onChange={(e) => setProfile({ ...profile, skills: e.target.value })}
                  className="input-field"
                  placeholder="React, Java, Python, Spring Boot, MySQL"
                />
                <p className="text-xs text-gray-500 mt-1">Separate skills with commas</p>
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Experience</label>
                <textarea
                  value={profile.experience}
                  onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                  className="input-field"
                  rows="4"
                  placeholder="Previous job roles, responsibilities, achievements..."
                />
              </div>
              
              <div>
                <label className="block text-gray-700 mb-2">Education</label>
                <textarea
                  value={profile.education}
                  onChange={(e) => setProfile({ ...profile, education: e.target.value })}
                  className="input-field"
                  rows="3"
                  placeholder="Degrees, certifications, institutions..."
                />
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-700 mb-2">LinkedIn Profile</label>
                  <input
                    type="url"
                    value={profile.linkedin}
                    onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
                    className="input-field"
                    placeholder="https://linkedin.com/in/username"
                  />
                </div>
                
                <div>
                  <label className="block text-gray-700 mb-2">GitHub Profile</label>
                  <input
                    type="url"
                    value={profile.github}
                    onChange={(e) => setProfile({ ...profile, github: e.target.value })}
                    className="input-field"
                    placeholder="https://github.com/username"
                  />
                </div>
              </div>
              
              <button type="submit" disabled={saving} className="btn-primary w-full">
                {saving ? 'Saving...' : (hasExistingProfile ? 'Update Profile' : 'Create Profile')}
              </button>
            </form>
          </div>
        </div>
        
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Resume/CV</h2>
            
            {resumeUrl ? (
              <div className="mb-4 p-3 bg-green-50 rounded-lg">
                <p className="text-sm text-green-800 font-medium mb-2">✓ Resume uploaded</p>
                <a 
                  href={resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline text-sm inline-flex items-center gap-1"
                >
                  View Resume
                </a>
              </div>
            ) : (
              <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-600">No resume uploaded yet</p>
              </div>
            )}
            
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="text-sm text-gray-600 mb-2">Upload your resume (PDF or DOC)</p>
              <p className="text-xs text-gray-500 mb-3">Max file size: 5MB</p>
              
              <label className={`btn-secondary cursor-pointer inline-block ${uploading ? 'opacity-50' : ''}`}>
                {uploading ? 'Uploading...' : (resumeUrl ? 'Update Resume' : 'Choose File')}
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleResumeUpload}
                  className="hidden"
                  disabled={uploading}
                />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}