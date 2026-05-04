package com.edusphere.attendanceservice.repository;

import com.edusphere.attendanceservice.model.AttendanceAuditLog;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AttendanceAuditLogRepository extends JpaRepository<AttendanceAuditLog, Long> {
}
