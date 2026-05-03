package com.edusphere.placementservice.dto;

import lombok.Data;

@Data
public class PlacementCriteriaRequest {
    private String companyName;
    private Double minCGPA;
    private String requiredSkills;
    private Integer minBacklogs;
    private String jobRole;
    private Double packageAmount;
    private String createdBy;
}
