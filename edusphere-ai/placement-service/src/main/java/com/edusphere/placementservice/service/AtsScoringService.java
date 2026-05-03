package com.edusphere.placementservice.service;

import com.edusphere.placementservice.model.PlacementCriteria;
import com.edusphere.placementservice.model.Resume;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AtsScoringService {

    public double scoreResume(Resume resume, PlacementCriteria criteria) {
        double score = 0.0;

        // 1. CGPA Match (Max 40 points)
        if (resume.getCgpa() != null && criteria.getMinCGPA() != null) {
            if (resume.getCgpa() >= criteria.getMinCGPA()) {
                score += 40.0;
            } else {
                // Partial score based on proportion
                double proportion = resume.getCgpa() / criteria.getMinCGPA();
                score += Math.max(0, proportion * 40.0);
            }
        }

        // 2. Skills Match (Max 40 points)
        if (resume.getSkills() != null && criteria.getRequiredSkills() != null && !criteria.getRequiredSkills().isEmpty()) {
            List<String> resumeSkills = Arrays.stream(resume.getSkills().split(","))
                    .map(String::trim).map(String::toLowerCase).collect(Collectors.toList());
            List<String> requiredSkills = Arrays.stream(criteria.getRequiredSkills().split(","))
                    .map(String::trim).map(String::toLowerCase).collect(Collectors.toList());

            long matchCount = requiredSkills.stream().filter(resumeSkills::contains).count();
            double skillScore = ((double) matchCount / requiredSkills.size()) * 40.0;
            score += Math.min(40.0, skillScore);
        }

        // 3. Backlogs (Max 20 points)
        // If backlogs <= criteria.minBacklogs, award full 20pts
        int studentBacklogs = resume.getBacklogs() != null ? resume.getBacklogs() : 0;
        int allowedBacklogs = criteria.getMinBacklogs() != null ? criteria.getMinBacklogs() : 0;
        
        if (studentBacklogs <= allowedBacklogs) {
            score += 20.0;
        } else {
            // Deduct 5 points for every extra backlog
            int extraBacklogs = studentBacklogs - allowedBacklogs;
            double backlogScore = Math.max(0, 20.0 - (extraBacklogs * 5.0));
            score += backlogScore;
        }

        // Return score out of 100
        return Math.min(100.0, score);
    }
}
