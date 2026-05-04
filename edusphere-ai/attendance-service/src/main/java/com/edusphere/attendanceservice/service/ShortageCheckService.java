package com.edusphere.attendanceservice.service;

import com.edusphere.attendanceservice.model.AttendanceNotification;
import com.edusphere.attendanceservice.model.AttendanceSummary;
import com.edusphere.attendanceservice.model.AttendanceThreshold;
import com.edusphere.attendanceservice.repository.AttendanceNotificationRepository;
import com.edusphere.attendanceservice.repository.AttendanceSummaryRepository;
import com.edusphere.attendanceservice.repository.AttendanceThresholdRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ShortageCheckService {

    private final AttendanceThresholdRepository thresholdRepository;
    private final AttendanceSummaryRepository summaryRepository;
    private final AttendanceNotificationRepository notificationRepository;
    private final RestTemplate restTemplate;

    @Async
    public void checkAndNotify(String subjectCode, String department, String semester) {
        // 1. Get threshold for department
        AttendanceThreshold threshold = thresholdRepository.findByDepartment(department)
                .orElse(AttendanceThreshold.builder().department(department).threshold(75.0).warningPercentage(80.0).build());

        // 2. Query attendance_summaries for students in this dept/sem
        // The summary recalculation already updated summaries.
        List<AttendanceSummary> summaries = summaryRepository.findByDepartment(department).stream()
                .filter(s -> semester.equals(s.getSemester()))
                .toList();

        for (AttendanceSummary summary : summaries) {
            // 3. For students where percentage dropped below threshold
            if (summary.getPercentage() < threshold.getThreshold()) {
                // Check if notification sent in last 7 days
                List<AttendanceNotification> recent = notificationRepository.findByStudentIdAndCreatedAtAfter(
                        summary.getStudentId(), LocalDateTime.now().minusDays(7));

                if (recent.isEmpty()) {
                    sendShortageNotifications(summary, subjectCode, threshold.getThreshold());
                }
            }
        }
    }

    private void sendShortageNotifications(AttendanceSummary summary, String subjectCode, Double threshold) {
        // Fetch student details
        String studentUrl = "http://student-service/api/students/" + summary.getStudentId();
        Map<String, Object> student = restTemplate.getForObject(studentUrl, Map.class);
        if (student == null) return;

        String name = (String) student.get("name");
        String rollNo = (String) student.get("rollNo");
        
        // Calculate shortfall
        int total = summary.getTotalClasses();
        int present = summary.getTotalPresent();
        double needed = (threshold / 100.0 * total - present) / (1 - threshold / 100.0);
        int shortfall = Math.max(0, (int) Math.ceil(needed));

        String studentMsg = String.format(
                "Your attendance in %s has dropped to %.1f%%. You need %d more classes to reach %.0f%%. Please attend regularly.",
                subjectCode, summary.getPercentage(), shortfall, threshold);

        String tutorMsg = String.format(
                "%s (Roll: %s) attendance in %s is %.1f%% — below threshold.",
                name, rollNo, subjectCode, summary.getPercentage());

        // a. Save notification for student
        notificationRepository.save(AttendanceNotification.builder()
                .studentId(summary.getStudentId())
                .message(studentMsg)
                .build());

        // b. Send email (mock)
        log.info("EMAIL TO STUDENT [{}]: {}", student.get("email"), studentMsg);

        // c. Notify Class Tutor (mock notification to tutor)
        // Find tutor email - usually stored in dept/sem mapping in auth-service or timetable-service
        log.info("NOTIFY CLASS TUTOR of {}/{}: {}", summary.getDepartment(), summary.getSemester(), tutorMsg);
    }
}
