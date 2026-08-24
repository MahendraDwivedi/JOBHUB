package com.JobHub.JobHub.service;

import java.util.List;

import com.JobHub.JobHub.dto.ApplicationDTO;
import com.JobHub.JobHub.model.Application;

public interface ApplicationService {

    String applyJob(Long jobId, String userEmail);

    String withdrawApplication(Long jobId, String userEmail);

    List<Application> getMyApplications(String userEmail);

    List<ApplicationDTO> getApplicants(Long jobId);  

    String updateApplicationStatus(Long applicationId,
                                   String status,
                                   String message);
}