package com.edusphere.attendanceservice.repository;

import com.edusphere.attendanceservice.model.LeaveRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface LeaveRecordRepository extends JpaRepository<LeaveRecord, Long> {
    List<LeaveRecord> findByStudentId(Long studentId);
    List<LeaveRecord> findByStudentIdAndStartDateLessThanEqualAndEndDateGreaterThanEqual(Long studentId, LocalDate end, LocalDate start);
}
