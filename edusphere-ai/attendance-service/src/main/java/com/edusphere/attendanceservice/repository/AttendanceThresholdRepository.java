package com.edusphere.attendanceservice.repository;

import com.edusphere.attendanceservice.model.AttendanceThreshold;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface AttendanceThresholdRepository extends JpaRepository<AttendanceThreshold, Long> {
    Optional<AttendanceThreshold> findByDepartment(String department);
}
