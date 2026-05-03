package com.edusphere.placementservice.controller;

import com.edusphere.placementservice.dto.PlacementCriteriaRequest;
import com.edusphere.placementservice.dto.ResumeRequest;
import com.edusphere.placementservice.model.PlacementCriteria;
import com.edusphere.placementservice.model.Resume;
import com.edusphere.placementservice.repository.PlacementCriteriaRepository;
import com.edusphere.placementservice.service.PlacementService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/placement")
@RequiredArgsConstructor
public class PlacementController {

    private final PlacementService placementService;
    private final PlacementCriteriaRepository criteriaRepository;

    @PostMapping("/criteria")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PLACEMENT_OFFICER')")
    public ResponseEntity<PlacementCriteria> saveCriteria(@RequestBody PlacementCriteriaRequest request) {
        return ResponseEntity.ok(placementService.saveCriteria(request));
    }

    @GetMapping("/criteria")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','STUDENT')")
    public ResponseEntity<List<PlacementCriteria>> getAllCriteria() {
        return ResponseEntity.ok(criteriaRepository.findAll());
    }

    @PostMapping("/resume/upload")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PLACEMENT_OFFICER')")
    public ResponseEntity<Resume> uploadResume(@RequestBody ResumeRequest request) {
        return ResponseEntity.ok(placementService.uploadResume(request));
    }

    @PostMapping("/shortlist/{criteriaId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PLACEMENT_OFFICER')")
    public ResponseEntity<List<Resume>> scoreAndShortlist(@PathVariable Long criteriaId) {
        return ResponseEntity.ok(placementService.scoreAndShortlist(criteriaId));
    }

    @GetMapping("/shortlist/{criteriaId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','STUDENT')")
    public ResponseEntity<List<Resume>> getShortlistedStudents(@PathVariable Long criteriaId) {
        return ResponseEntity.ok(placementService.getShortlistedStudents(criteriaId));
    }

    @GetMapping("/ranked/{criteriaId}")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD','STUDENT')")
    public ResponseEntity<List<Resume>> getRankedList(@PathVariable Long criteriaId) {
        return ResponseEntity.ok(placementService.getRankedList(criteriaId));
    }

    @GetMapping("/resumes")
    @PreAuthorize("hasAnyRole('SUPER_ADMIN','PRINCIPAL','PLACEMENT_OFFICER','HOD')")
    public ResponseEntity<List<Resume>> getAllResumes() {
        return ResponseEntity.ok(placementService.getRankedList(0L));
    }
}
