package com.JobHub.JobHub.service.impl;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;

import com.JobHub.JobHub.dto.CandidateProfileDTO;
import com.JobHub.JobHub.model.CandidateProfile;
import com.JobHub.JobHub.model.User;
import com.JobHub.JobHub.repository.CandidateProfileRepository;
import com.JobHub.JobHub.repository.UserRepository;
import com.JobHub.JobHub.service.ProfileService;

import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.File;
import java.io.IOException;

@Service
public class ProfileServiceImpl implements ProfileService {

        @Autowired
        private CandidateProfileRepository profileRepository;

        @Autowired
        private UserRepository userRepository;

        @Value("${file.upload-dir}")
        private String uploadDir;

        @Override
        public CandidateProfile createOrUpdateProfile(CandidateProfileDTO dto, String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                CandidateProfile profile = profileRepository
                                .findByUser(user)
                                .orElse(new CandidateProfile());

                profile.setUser(user);
                profile.setPhone(dto.getPhone());
                profile.setSkills(dto.getSkills());
                profile.setExperience(dto.getExperience());
                profile.setEducation(dto.getEducation());
                profile.setLinkedin(dto.getLinkedin());
                profile.setGithub(dto.getGithub());
                profile.setBio(dto.getBio());

                return profileRepository.save(profile);
        }

        @Override
        public CandidateProfile getProfile(String email) {
                User user = userRepository.findByEmail(email)
                                .orElseThrow(() -> new RuntimeException("User not found"));

                // Return empty profile if not found instead of throwing exception
                return profileRepository.findByUser(user)
                                .orElseGet(() -> {
                                        CandidateProfile emptyProfile = new CandidateProfile();
                                        emptyProfile.setUser(user);
                                        emptyProfile.setPhone("");
                                        emptyProfile.setSkills("");
                                        emptyProfile.setExperience("");
                                        emptyProfile.setEducation("");
                                        emptyProfile.setLinkedin("");
                                        emptyProfile.setGithub("");
                                        emptyProfile.setBio("");
                                        return emptyProfile;
                                });
        }

        @Override
        public String uploadResume(MultipartFile file, String email) {
                try {
                        User user = userRepository.findByEmail(email)
                                        .orElseThrow(() -> new RuntimeException("User not found"));

                        CandidateProfile profile = profileRepository
                                        .findByUser(user)
                                        .orElseGet(() -> {
                                                CandidateProfile newProfile = new CandidateProfile();
                                                newProfile.setUser(user);
                                                return newProfile;
                                        });

                        // Clean filename (remove special characters)
                        String originalFilename = file.getOriginalFilename();
                        String cleanFileName = System.currentTimeMillis() + "_"
                                        + originalFilename.replaceAll("[^a-zA-Z0-9.-]", "_");

                        // Ensure upload directory exists
                        File dir = new File(uploadDir);
                        if (!dir.exists()) {
                                boolean created = dir.mkdirs();
                                System.out.println("Upload directory created: " + created + " at "
                                                + dir.getAbsolutePath());
                        }

                        String filePath = dir.getAbsolutePath() + File.separator + cleanFileName;
                        System.out.println("Saving file to: " + filePath);

                        file.transferTo(new File(filePath));

                        // Save relative path
                        String relativePath = "/uploads/" + cleanFileName;
                        profile.setResumeUrl(relativePath);
                        profileRepository.save(profile);

                        System.out.println("Resume saved. Relative path: " + relativePath);

                        // Return the relative path
                        return relativePath;

                } catch (IOException e) {
                        e.printStackTrace();
                        throw new RuntimeException("File upload failed: " + e.getMessage());
                }
        }
}