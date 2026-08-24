package com.JobHub.JobHub.dto;

import com.JobHub.JobHub.model.Role;
import lombok.Data;

@Data
public class CandidateInfoDTO {
    private Long id;
    private String name;
    private String email;
    private Role role;
    private String resumeUrl;  
}