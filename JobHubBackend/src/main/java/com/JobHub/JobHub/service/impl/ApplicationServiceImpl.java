package com.JobHub.JobHub.service.impl;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.JobHub.JobHub.dto.ApplicationDTO;
import com.JobHub.JobHub.dto.CandidateInfoDTO;
import com.JobHub.JobHub.model.Application;
import com.JobHub.JobHub.model.ApplicationStatus;
import com.JobHub.JobHub.model.CandidateProfile;
import com.JobHub.JobHub.model.Job;
import com.JobHub.JobHub.model.User;
import com.JobHub.JobHub.repository.ApplicationRepository;
import com.JobHub.JobHub.repository.CandidateProfileRepository;
import com.JobHub.JobHub.repository.JobRepository;
import com.JobHub.JobHub.repository.UserRepository;
import com.JobHub.JobHub.service.ApplicationService;

@Service
public class ApplicationServiceImpl implements ApplicationService {

    @Autowired
    private ApplicationRepository applicationRepository;

    @Autowired
    private JobRepository jobRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CandidateProfileRepository candidateProfileRepository;

    @Override
    public String applyJob(Long jobId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        if (applicationRepository.findByJobAndCandidate(job, user).isPresent()) {
            return "Already applied";
        }

        Application application = Application.builder()
                .job(job)
                .candidate(user)
                .status(ApplicationStatus.APPLIED)
                .appliedAt(LocalDateTime.now())
                .build();

        applicationRepository.save(application);
        return "Applied successfully";
    }

    @Override
    public String withdrawApplication(Long jobId, String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        Application application = applicationRepository.findByJobAndCandidate(job, user)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus(ApplicationStatus.WITHDRAWN);
        applicationRepository.save(application);
        return "Application withdrawn";
    }

    @Override
    public List<Application> getMyApplications(String userEmail) {
        User user = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        // This will now return applications with job data loaded
        List<Application> applications = applicationRepository.findByCandidate(user);
        
        // Debug logging
        System.out.println("=== DEBUG: Found " + applications.size() + " applications for user " + userEmail);
        for (Application app : applications) {
            System.out.println("Application ID: " + app.getId() + 
                             ", Job ID: " + (app.getJob() != null ? app.getJob().getId() : "null") +
                             ", Job Title: " + (app.getJob() != null ? app.getJob().getTitle() : "null"));
        }
        
        return applications;
    }

    @Override
    public List<ApplicationDTO> getApplicants(Long jobId) {
        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new RuntimeException("Job not found"));

        List<Application> applications = applicationRepository.findByJob(job);
        
        return applications.stream().map(app -> {
            ApplicationDTO dto = new ApplicationDTO();
            dto.setId(app.getId());
            dto.setJobId(app.getJob().getId());
            dto.setAppliedAt(app.getAppliedAt());
            dto.setStatus(app.getStatus().toString());
            dto.setMessage(app.getMessage());
            dto.setJob(app.getJob());
            
            CandidateInfoDTO candidateDTO = new CandidateInfoDTO();
            candidateDTO.setId(app.getCandidate().getId());
            candidateDTO.setName(app.getCandidate().getName());
            candidateDTO.setEmail(app.getCandidate().getEmail());
            candidateDTO.setRole(app.getCandidate().getRole());
            
            CandidateProfile profile = candidateProfileRepository.findByUser(app.getCandidate()).orElse(null);
            if (profile != null && profile.getResumeUrl() != null) {
                candidateDTO.setResumeUrl(profile.getResumeUrl());
            }
            
            dto.setCandidate(candidateDTO);
            return dto;
        }).collect(Collectors.toList());
    }

    @Override
    @Transactional
    public String updateApplicationStatus(Long applicationId, String status, String message) {
        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        application.setStatus(ApplicationStatus.valueOf(status));
        application.setMessage(message);
        applicationRepository.save(application);
        return "Status updated";
    }
}