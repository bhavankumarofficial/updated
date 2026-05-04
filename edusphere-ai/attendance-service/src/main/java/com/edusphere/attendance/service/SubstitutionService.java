package com.edusphere.attendance.service;

import com.edusphere.attendance.dto.SubstitutionRequest;
import com.edusphere.attendance.entity.SubstitutionRecord;
import com.edusphere.attendance.entity.SubstitutionStatus;
import com.edusphere.attendance.repository.SubstitutionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class SubstitutionService {

    private final SubstitutionRepository substitutionRepository;

    // Faculty raises a substitution request
    @Transactional
    public SubstitutionRecord requestSubstitution(
            SubstitutionRequest request, String substituteFacultyEmail) {

        SubstitutionRecord record = SubstitutionRecord.builder()
            .substituteFacultyEmail(substituteFacultyEmail.toLowerCase().trim())
            .originalFacultyEmail(request.getOriginalFacultyEmail().toLowerCase().trim())
            .department(request.getDepartment())
            .semester(request.getSemester())
            .section(request.getSection())
            .subjectCode(request.getSubjectCode().toUpperCase().trim())
            .date(request.getDate())
            .period(request.getPeriod())
            .reason(request.getReason())
            .approvalStatus(SubstitutionStatus.PENDING)
            .requestedAt(LocalDateTime.now())
            .build();

        return substitutionRepository.save(record);
    }

    // HOD approves a substitution request
    @Transactional
    public SubstitutionRecord approveSubstitution(Long id, String hodEmail) {
        SubstitutionRecord record = substitutionRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Substitution request not found: " + id));

        if (record.getApprovalStatus() != SubstitutionStatus.PENDING) {
            throw new IllegalStateException("Request is already " + record.getApprovalStatus());
        }

        record.setApprovalStatus(SubstitutionStatus.APPROVED);
        record.setReviewedBy(hodEmail.toLowerCase().trim());
        record.setReviewedAt(LocalDateTime.now());

        log.info("[Substitution] Approved id={} by HOD={}", id, hodEmail);
        return substitutionRepository.save(record);
    }

    // HOD rejects a substitution request
    @Transactional
    public SubstitutionRecord rejectSubstitution(Long id, String hodEmail) {
        SubstitutionRecord record = substitutionRepository.findById(id)
            .orElseThrow(() -> new IllegalArgumentException("Substitution request not found: " + id));

        if (record.getApprovalStatus() != SubstitutionStatus.PENDING) {
            throw new IllegalStateException("Request is already " + record.getApprovalStatus());
        }

        record.setApprovalStatus(SubstitutionStatus.REJECTED);
        record.setReviewedBy(hodEmail.toLowerCase().trim());
        record.setReviewedAt(LocalDateTime.now());

        log.info("[Substitution] Rejected id={} by HOD={}", id, hodEmail);
        return substitutionRepository.save(record);
    }

    // HOD dashboard — pending requests for dept
    public List<SubstitutionRecord> getPendingForDept(String department) {
        return substitutionRepository.findByDepartmentAndApprovalStatus(
            department, SubstitutionStatus.PENDING);
    }

    // Faculty — their own requests for today
    public List<SubstitutionRecord> getMyRequestsToday(String facultyEmail) {
        return substitutionRepository.findBySubstituteFacultyEmailAndDate(
            facultyEmail.toLowerCase().trim(),
            java.time.LocalDate.now());
    }
}
