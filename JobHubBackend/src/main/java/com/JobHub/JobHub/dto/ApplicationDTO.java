package com.JobHub.JobHub.dto;

import com.JobHub.JobHub.model.Job;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ApplicationDTO {
    
    private Long id;
    
    private Long jobId;
    
    private LocalDateTime appliedAt;
    
    private String status;
    
    private String message;
    
    // Full job details for recruiter view
    private Job job;
    
    // Full candidate details with resume URL
    private CandidateInfoDTO candidate;
}