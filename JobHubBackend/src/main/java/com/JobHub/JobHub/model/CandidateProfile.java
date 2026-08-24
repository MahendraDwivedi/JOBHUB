package com.JobHub.JobHub.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "candidate_profiles")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CandidateProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String phone;

    private String skills;

    private String experience;

    private String education;

    private String linkedin;

    private String github;

    private String bio;

    private String resumeUrl;

    @OneToOne
    @JoinColumn(name = "user_id")
    private User user;

}
