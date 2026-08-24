package com.JobHub.JobHub.service;

import org.springframework.web.multipart.MultipartFile;

import com.JobHub.JobHub.dto.CandidateProfileDTO;
import com.JobHub.JobHub.model.CandidateProfile;

public interface ProfileService {

    CandidateProfile createOrUpdateProfile(
            CandidateProfileDTO dto,
            String email
    );

    CandidateProfile getProfile(String email);

    String uploadResume(MultipartFile file, String email);
}
