package com.JobHub.JobHub.dto;

import com.JobHub.JobHub.model.Role;

import lombok.Data;

@Data
public class RegisterDTO {
    
    private String name;
    private String email;
    private String password;
    private Role role; // "EMPLOYER" or "CANDIDATE"
    
}
