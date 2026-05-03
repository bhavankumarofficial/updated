package com.edusphere.placementservice.model;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "placement_criteria")
@Data
@NoArgsConstructor
public class PlacementCriteria {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String companyName;
    private Double minCGPA;
    private String requiredSkills; // comma-separated strings
    private Integer minBacklogs;
    private String jobRole;
    private Double packageAmount;
    private String createdBy;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;
}
