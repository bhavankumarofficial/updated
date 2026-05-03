package com.edusphere.placementservice.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "resumes")
@Data
@NoArgsConstructor
public class Resume {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long studentId;
    private String studentName;
    private String rollNo;
    private String department;
    private Double cgpa;
    private String skills; // comma-separated
    private String certifications;
    private String experience;
    private String filePath;
    private Integer backlogs; // Adding backlogs for ATS scoring

    private Double atsScore;
    private Boolean shortlisted;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime uploadedAt;
}
