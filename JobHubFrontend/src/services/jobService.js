import api from './api';

export const getAllJobs = async () => {
  const response = await api.get('/jobs');
    console.log(response);

  return response.data;
};

export const createJob = async (jobData) => {
  const response = await api.post('/jobs', jobData);
    console.log(response);

  return response.data;
};

export const getRecruiterJobs = async () => {
  const response = await api.get('/jobs/recruiter');
  console.log(response);
  
  return response.data;
};

export const deleteJob = async (jobId) => {
  const response = await api.delete(`/jobs/${jobId}`);
    console.log(response);
  
  return response.data;
};