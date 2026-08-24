package com.JobHub.JobHub.service.impl;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.JobHub.JobHub.dto.JobDTO;
import com.JobHub.JobHub.model.Application;
import com.JobHub.JobHub.model.Job;
import com.JobHub.JobHub.model.Role;
import com.JobHub.JobHub.model.User;
import com.JobHub.JobHub.repository.ApplicationRepository;
import com.JobHub.JobHub.repository.JobRepository;
import com.JobHub.JobHub.repository.UserRepository;
import com.JobHub.JobHub.service.JobService;

@Service
public class JobServiceImpl implements JobService {

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ApplicationRepository applicationRepository;

    @Override
    public Job createJob(JobDTO jobDTO, String recruiterEmail) {
        User recruiter = userRepository.findByEmail(recruiterEmail)
                .orElseThrow(() -> new RuntimeException("Recruiter not found"));

        Job job = Job.builder()
                .title(jobDTO.getTitle())
                .description(jobDTO.getDescription())
                .location(jobDTO.getLocation())
                .salary(jobDTO.getSalary())
                .jobType(jobDTO.getJobType())
                .experienceRequired(jobDTO.getExperienceRequired())
                .vacancies(jobDTO.getVacancies())
                .applicationDeadline(jobDTO.getApplicationDeadline())
                .createdAt(LocalDateTime.now())
                .recruiter(recruiter)
                .build();

        return jobRepository.save(job);
    }

    @Override
    public List<Job> getAllJobs() {
        return jobRepository.findAll();
    }

    @Override
    public Job getJobById(Long jobId) {
        return jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));
    }

    @Override
    public List<Job> getRecruiterJobs(String recruiterEmail) {
        User recruiter = userRepository.findByEmail(recruiterEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return jobRepository.findByRecruiter(recruiter);
    }

    @Override
    @Transactional  // IMPORTANT: Add this annotation
    public String deleteJob(Long jobId, String recruiterEmail) {
        User recruiter = userRepository.findByEmail(recruiterEmail)
                .orElseThrow(() -> new RuntimeException("Recruiter not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        // Check if job belongs to this recruiter
        if (!job.getRecruiter().getId().equals(recruiter.getId())) {
            throw new RuntimeException("You can only delete your own jobs");
        }

        // Check if job has any applications
        List<Application> applications = applicationRepository.findByJob(job);
        if (!applications.isEmpty()) {
            // Delete all applications first
            applicationRepository.deleteAll(applications);
            System.out.println("Deleted " + applications.size() + " applications for job " + jobId);
        }

        // Now delete the job
        jobRepository.delete(job);
        System.out.println("Deleted job " + jobId);

        return "Job deleted successfully";
    }
}