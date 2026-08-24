// package com.JobHub.JobHub.controller;

// import org.springframework.beans.factory.annotation.Autowired;
// import org.springframework.security.access.prepost.PreAuthorize;
// import org.springframework.security.core.Authentication;
// import org.springframework.web.bind.annotation.*;
// import org.springframework.web.multipart.MultipartFile;

// import com.JobHub.JobHub.dto.CandidateProfileDTO;
// import com.JobHub.JobHub.model.CandidateProfile;
// import com.JobHub.JobHub.service.ProfileService;

// @RestController
// @RequestMapping("/api/profile")
// public class ProfileController {

//     @Autowired
//     private ProfileService profileService;

//     // Create / Update Profile
//     @PreAuthorize("hasAuthority('ROLE_USER')")
//     @PostMapping
//     public CandidateProfile createProfile(
//             @RequestBody CandidateProfileDTO dto,
//             Authentication auth) {

//         return profileService.createOrUpdateProfile(
//                 dto,
//                 auth.getName()
//         );
//     }

//     // Get Profile
//     @PreAuthorize("hasAuthority('ROLE_USER')")
//     @GetMapping
//     public CandidateProfile getProfile(Authentication auth) {

//         return profileService.getProfile(auth.getName());
//     }

//     // Upload Resume
//     @PreAuthorize("hasAuthority('ROLE_USER')")
//     @PostMapping("/upload")
//     public String uploadResume(
//             @RequestParam("file") MultipartFile file,
//             Authentication auth) {

//         return profileService.uploadResume(file, auth.getName());
//     }
// }



package com.JobHub.JobHub.controller;

import com.JobHub.JobHub.dto.CandidateProfileDTO;
import com.JobHub.JobHub.model.CandidateProfile;
import com.JobHub.JobHub.service.ProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    @Autowired
    private ProfileService profileService;

    @PreAuthorize("hasAuthority('ROLE_USER')")
    @GetMapping
    public ResponseEntity<CandidateProfile> getProfile(Authentication authentication) {
        CandidateProfile profile = profileService.getProfile(authentication.getName());
        return ResponseEntity.ok(profile);
    }

    @PreAuthorize("hasAuthority('ROLE_USER')")
    @PostMapping
    public ResponseEntity<CandidateProfile> createOrUpdateProfile(
            @RequestBody CandidateProfileDTO profileDTO,
            Authentication authentication) {
        CandidateProfile profile = profileService.createOrUpdateProfile(profileDTO, authentication.getName());
        return ResponseEntity.ok(profile);
    }

    @PreAuthorize("hasAuthority('ROLE_USER')")
    @PostMapping("/upload")
    public ResponseEntity<Map<String, String>> uploadResume(
            @RequestParam("file") MultipartFile file,
            Authentication authentication) {
        String resumeUrl = profileService.uploadResume(file, authentication.getName());
        Map<String, String> response = new HashMap<>();
        response.put("resumeUrl", resumeUrl);
        response.put("message", "Resume uploaded successfully");
        return ResponseEntity.ok(response);
    }
}