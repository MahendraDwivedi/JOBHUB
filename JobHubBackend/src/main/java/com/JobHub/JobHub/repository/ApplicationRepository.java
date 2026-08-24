package com.JobHub.JobHub.repository;

import com.JobHub.JobHub.model.Application;
import com.JobHub.JobHub.model.Job;
import com.JobHub.JobHub.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, Long> {
    
    List<Application> findByJob(Job job);
    
    // Use JPQL query to ensure job data is loaded
    @Query("SELECT a FROM Application a LEFT JOIN FETCH a.job WHERE a.candidate = :candidate")
    List<Application> findByCandidateWithJob(@Param("candidate") User candidate);
    
    // Default method for backward compatibility
    default List<Application> findByCandidate(User candidate) {
        return findByCandidateWithJob(candidate);
    }
    
    Optional<Application> findByJobAndCandidate(Job job, User candidate);
    
    long countByJob(Job job);
}