package com.JobHub.JobHub.service;

import java.util.List;

import com.JobHub.JobHub.dto.JobDTO;
import com.JobHub.JobHub.model.Job;

public interface JobService {

    Job createJob(JobDTO jobDTO, String recruiterEmail);

    List<Job> getAllJobs();

    Job getJobById(Long jobId);

    List<Job> getRecruiterJobs(String recruiterEmail);

    String deleteJob(Long jobId , String recruiterEmail);

}
