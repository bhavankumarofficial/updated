package com.edusphere.attendance.controller;

import com.edusphere.attendance.dto.SubstitutionRequest;
import com.edusphere.attendance.entity.SubstitutionRecord;
import com.edusphere.attendance.service.SubstitutionService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.*;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/attendance/substitution")
@RequiredArgsConstructor
public class SubstitutionController {

    private final SubstitutionService substitutionService;
    private final com.edusphere.attendanceservice.security.JwtUtil jwtUtil;

    private String extractEmailFromJwt(HttpServletRequest request) {
        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return jwtUtil.extractEmail(authHeader.substring(7));
        }
        return null;
    }

    private String extractDeptFromJwt(HttpServletRequest request) {
        String authHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            return jwtUtil.extractClaim(authHeader.substring(7), claims -> (String) claims.get("department"));
        }
        return "IT"; // Fallback
    }

    // FACULTY: raise a substitution request
    @PostMapping("/request")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR')")
    public ResponseEntity<SubstitutionRecord> requestSubstitution(
            @Valid @RequestBody SubstitutionRequest request,
            HttpServletRequest httpRequest) {

        String facultyEmail = extractEmailFromJwt(httpRequest);
        if (facultyEmail == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(substitutionService.requestSubstitution(request, facultyEmail));
    }

    // HOD: view pending substitution requests for their dept
    @GetMapping("/pending")
    @PreAuthorize("hasRole('HOD')")
    public ResponseEntity<List<SubstitutionRecord>> getPending(HttpServletRequest httpRequest) {
        String dept = extractDeptFromJwt(httpRequest);
        return ResponseEntity.ok(substitutionService.getPendingForDept(dept));
    }

    // HOD: approve a substitution request
    @PatchMapping("/{id}/approve")
    @PreAuthorize("hasRole('HOD')")
    public ResponseEntity<SubstitutionRecord> approve(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {

        String hodEmail = extractEmailFromJwt(httpRequest);
        if (hodEmail == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return ResponseEntity.ok(substitutionService.approveSubstitution(id, hodEmail));
    }

    // HOD: reject a substitution request
    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasRole('HOD')")
    public ResponseEntity<SubstitutionRecord> reject(
            @PathVariable Long id,
            HttpServletRequest httpRequest) {

        String hodEmail = extractEmailFromJwt(httpRequest);
        if (hodEmail == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return ResponseEntity.ok(substitutionService.rejectSubstitution(id, hodEmail));
    }

    // FACULTY: check my substitution requests for today
    @GetMapping("/my-today")
    @PreAuthorize("hasAnyRole('FACULTY', 'CLASS_TUTOR')")
    public ResponseEntity<List<SubstitutionRecord>> myToday(HttpServletRequest httpRequest) {
        String facultyEmail = extractEmailFromJwt(httpRequest);
        if (facultyEmail == null) return ResponseEntity.status(HttpStatus.UNAUTHORIZED).build();
        return ResponseEntity.ok(substitutionService.getMyRequestsToday(facultyEmail));
    }
}
