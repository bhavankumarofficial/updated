package com.edusphere.attendanceservice.repository;

import com.edusphere.attendanceservice.model.AttendanceNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;

@Repository
public interface AttendanceNotificationRepository extends JpaRepository<AttendanceNotification, Long> {
    List<AttendanceNotification> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<AttendanceNotification> findByRecipientDepartmentAndRecipientRoleOrderByCreatedAtDesc(String department, String role);
    List<AttendanceNotification> findByRecipientEmailOrderByCreatedAtDesc(String email);
    List<AttendanceNotification> findByStudentIdAndCreatedAtAfter(Long studentId, LocalDateTime date);
}
