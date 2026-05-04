package com.edusphere.attendanceservice.repository;

import com.edusphere.attendanceservice.model.AttendanceEditRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AttendanceEditRequestRepository extends JpaRepository<AttendanceEditRequest, Long> {
    List<AttendanceEditRequest> findByDepartmentAndStatus(String department, String status);
}
