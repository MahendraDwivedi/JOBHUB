package com.JobHub.JobHub.controller;

import com.JobHub.JobHub.dto.ApplicationDTO;
import com.JobHub.JobHub.model.Application;
import com.JobHub.JobHub.service.ApplicationService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
public class ApplicationController {

    @Autowired
    private ApplicationService applicationService;

    @PreAuthorize("hasAuthority('ROLE_USER')")
    @PostMapping("/apply/{jobId}")
    public String apply(@PathVariable Long jobId, Authentication authentication) {
        return applicationService.applyJob(jobId, authentication.getName());
    }

    @PreAuthorize("hasAuthority('ROLE_USER')")
    @PostMapping("/withdraw/{jobId}")
    public String withdraw(@PathVariable Long jobId, Authentication authentication) {
        return applicationService.withdrawApplication(jobId, authentication.getName());
    }

    @PreAuthorize("hasAuthority('ROLE_USER')")
    @GetMapping("/my")
    public List<Application> myApplications(Authentication authentication) {
        return applicationService.getMyApplications(authentication.getName());
    }

    @PreAuthorize("hasAuthority('ROLE_RECRUITER')")
    @GetMapping("/job/{jobId}")
    public List<ApplicationDTO> getApplicants(@PathVariable Long jobId) {
        return applicationService.getApplicants(jobId);
    }

    @PreAuthorize("hasAuthority('ROLE_RECRUITER')")
    @PutMapping("/{applicationId}")
    public String updateStatus(@PathVariable Long applicationId,
                               @RequestParam String status,
                               @RequestParam(required = false) String message) {
        return applicationService.updateApplicationStatus(applicationId, status, message);
    }
}