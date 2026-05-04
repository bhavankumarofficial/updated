package com.edusphere.attendance.service;

import com.edusphere.attendance.client.TimetableServiceClient;
import com.edusphere.attendance.dto.CurrentClassResponse;
import com.edusphere.attendance.dto.TimetableGridResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

@Slf4j
@Service
@RequiredArgsConstructor
public class CurrentClassDetectionService {

    private final TimetableServiceClient timetableServiceClient;
    private final PeriodResolverService periodResolverService;

    /**
     * @param facultyEmail  extracted from JWT (lowercase)
     * @param dept          extracted from JWT or user profile
     * @param jwtToken      full "Bearer ..." header value — forwarded to timetable-service
     * @return Optional.empty() if no class is active now (204 should be returned to frontend)
     */
    public Optional<CurrentClassResponse> detectCurrentClass(String facultyEmail, String dept, String jwtToken) {

        // 1. Resolve current period (returns empty if between periods or outside schedule)
        Optional<Integer> currentPeriod = periodResolverService.getCurrentPeriod();
        if (currentPeriod.isEmpty()) {
            log.info("[AutoDetect] No active period right now for dept={}", dept);
            return Optional.empty();
        }

        // 2. Fetch all published timetable grids for this dept (circuit-broken)
        List<TimetableGridResponse> grids = timetableServiceClient.getActiveGridsForDept(dept, jwtToken);
        if (grids.isEmpty()) {
            log.warn("[AutoDetect] No timetable grids returned — timetable-service may be down");
            return Optional.empty();
        }

        // 3. Scan each grid's facultyMapJson for this faculty's email
        String normalizedEmail = facultyEmail.toLowerCase().trim();

        for (TimetableGridResponse grid : grids) {
            Map<String, String> facultyMap = grid.getFacultyMap();
            for (Map.Entry<String, String> entry : facultyMap.entrySet()) {
                if (entry.getValue() != null && normalizedEmail.equalsIgnoreCase(entry.getValue())) {
                    // Match found
                    return Optional.of(CurrentClassResponse.builder()
                        .dept(grid.getDepartment())
                        .sem(grid.getSemester())
                        .section(grid.getSection())
                        .subjectCode(entry.getKey())
                        .period(currentPeriod.get())
                        .facultyEmail(facultyEmail)
                        .build());
                }
            }
        }

        log.info("[AutoDetect] Faculty email={} not found in any active timetable for dept={}", normalizedEmail, dept);
        return Optional.empty();
    }
}
