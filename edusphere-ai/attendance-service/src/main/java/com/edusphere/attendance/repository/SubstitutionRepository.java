package com.edusphere.attendance.repository;

import com.edusphere.attendance.entity.SubstitutionRecord;
import com.edusphere.attendance.entity.SubstitutionStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface SubstitutionRepository extends JpaRepository<SubstitutionRecord, Long> {

    // Used by SubstitutionDetectionService to check if a substitute faculty
    // has an approved slot right now
    Optional<SubstitutionRecord> findBySubstituteFacultyEmailAndDateAndPeriodAndApprovalStatus(
        String substituteFacultyEmail,
        LocalDate date,
        Integer period,
        SubstitutionStatus approvalStatus
    );

    // HOD dashboard — pending requests for their department
    List<SubstitutionRecord> findByDepartmentAndApprovalStatus(
        String department,
        SubstitutionStatus approvalStatus
    );

    // Faculty — their own pending/approved requests
    List<SubstitutionRecord> findBySubstituteFacultyEmailAndDate(
        String substituteFacultyEmail,
        LocalDate date
    );
}
