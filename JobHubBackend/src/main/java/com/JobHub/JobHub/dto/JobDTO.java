package com.JobHub.JobHub.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class JobDTO {
    private Long id;
    private String title;
    private String description;
    private String location;
    private String salary;
    private String jobType;
    private String experienceRequired;
    private Integer vacancies;
    private LocalDateTime applicationDeadline;
    private LocalDateTime createdAt;
    private Long recruiterId;
    private String recruiterName;
    private String recruiterEmail;
}