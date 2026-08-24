package com.JobHub.JobHub.controller;

import com.JobHub.JobHub.dto.JobDTO;
import com.JobHub.JobHub.model.Job;
import com.JobHub.JobHub.service.JobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/jobs")
public class JobController {

    @Autowired
    private JobService jobService;

    @GetMapping
    public List<Job> getAllJobs() {
        return jobService.getAllJobs();
    }

    @GetMapping("/recruiter")
    @PreAuthorize("hasAuthority('ROLE_RECRUITER')")
    public List<Job> getRecruiterJobs(Authentication authentication) {
        return jobService.getRecruiterJobs(authentication.getName());
    }

    @PostMapping
    @PreAuthorize("hasAuthority('ROLE_RECRUITER')")
    public Job createJob(@RequestBody JobDTO jobDTO, Authentication authentication) {
        return jobService.createJob(jobDTO, authentication.getName());
    }

    @DeleteMapping("/{jobId}")
    @PreAuthorize("hasAuthority('ROLE_RECRUITER')")
    public String deleteJob(@PathVariable Long jobId, Authentication authentication) {
        // Pass both jobId AND the recruiter email from authentication
        return jobService.deleteJob(jobId, authentication.getName());
    }
}