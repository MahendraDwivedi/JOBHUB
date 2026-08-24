package com.JobHub.JobHub.service;

import com.JobHub.JobHub.dto.LoginDTO;
import com.JobHub.JobHub.dto.RegisterDTO;

public interface AuthService {
    
    String login(LoginDTO loginDTO);
    String register(RegisterDTO registerDTO);
} 
