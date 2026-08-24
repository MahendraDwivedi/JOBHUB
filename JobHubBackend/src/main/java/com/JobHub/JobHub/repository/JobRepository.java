package com.JobHub.JobHub.repository;


import org.springframework.data.jpa.repository.JpaRepository;

import com.JobHub.JobHub.model.Job;
import com.JobHub.JobHub.model.User;

import java.util.List;

public interface JobRepository extends JpaRepository<Job, Long> {

    List<Job> findByRecruiter(User recruiter);

    List<Job> findByLocation(String location);

    List<Job> findByTitleContaining(String keyword);

}