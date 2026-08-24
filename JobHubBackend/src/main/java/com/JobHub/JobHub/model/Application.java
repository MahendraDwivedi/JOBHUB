package com.JobHub.JobHub.model;

import jakarta.persistence.*;
import lombok.*;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

import java.time.LocalDateTime;

@Entity
@Table(name = "applications")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Application {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private LocalDateTime appliedAt;

    @Enumerated(EnumType.STRING)
    private ApplicationStatus status;

    @Column(length = 1000)
    private String message;

    @ManyToOne(fetch = FetchType.EAGER)  // Change to EAGER fetching
    @JoinColumn(name = "job_id")
    @JsonIgnoreProperties({"applications", "recruiter.password"})
    private Job job;

    @ManyToOne(fetch = FetchType.EAGER)  // Change to EAGER fetching
    @JoinColumn(name = "candidate_id")
    @JsonIgnoreProperties({"applications", "jobs", "password"})
    private User candidate;
}