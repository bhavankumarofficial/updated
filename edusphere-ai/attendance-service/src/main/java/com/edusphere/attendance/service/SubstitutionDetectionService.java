package com.edusphere.attendance.service;

import com.edusphere.attendance.dto.CurrentClassResponse;
import com.edusphere.attendance.entity.SubstitutionRecord;
import com.edusphere.attendance.entity.SubstitutionStatus;
import com.edusphere.attendance.repository.SubstitutionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class SubstitutionDetectionService {

    private final SubstitutionRepository substitutionRepository;
    private final PeriodResolverService periodResolverService;

    /**
     * Called only when regular auto-detect (facultyMapJson) returns empty.
     * Checks if Faculty A has an APPROVED substitution for the current period.
     *
     * @param facultyEmail  substitute faculty email (lowercase, from JWT)
     * @return Optional.empty() if no approved substitution exists right now
     */
    public Optional<CurrentClassResponse> detectSubstitution(String facultyEmail) {

        Optional<Integer> currentPeriod = periodResolverService.getCurrentPeriod();
        if (currentPeriod.isEmpty()) {
            return Optional.empty();
        }

        String normalizedEmail = facultyEmail.toLowerCase().trim();

        Optional<SubstitutionRecord> substitution = substitutionRepository
            .findBySubstituteFacultyEmailAndDateAndPeriodAndApprovalStatus(
                normalizedEmail,
                LocalDate.now(),
                currentPeriod.get(),
                SubstitutionStatus.APPROVED
            );

        if (substitution.isEmpty()) {
            log.info("[SubstitutionDetect] No approved substitution for faculty={} period={}",
                normalizedEmail, currentPeriod.get());
            return Optional.empty();
        }

        SubstitutionRecord record = substitution.get();
        log.info("[SubstitutionDetect] Approved substitution found: faculty={} taking {}/{}/{} period={}",
            normalizedEmail, record.getDepartment(), record.getSemester(),
            record.getSection(), currentPeriod.get());

        return Optional.of(CurrentClassResponse.builder()
            .dept(record.getDepartment())
            .sem(record.getSemester())
            .section(record.getSection())
            .subjectCode(record.getSubjectCode())
            .period(currentPeriod.get())
            .facultyEmail(facultyEmail)
            .isSubstitution(true)                        // flag for frontend banner
            .originalFacultyEmail(record.getOriginalFacultyEmail())
            .build());
    }
}
