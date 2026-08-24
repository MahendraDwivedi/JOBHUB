package com.JobHub.JobHub.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.JobHub.JobHub.model.RecruiterProfile;
import com.JobHub.JobHub.model.User;

public interface RecruiterProfileRepository extends JpaRepository<RecruiterProfile, Long> {
    
    Optional<RecruiterProfile> findByUser(User user);
}
