package com.edusphere.attendanceservice.repository;

import com.edusphere.attendanceservice.model.AttendanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceRecordRepository extends JpaRepository<AttendanceRecord, Long> {
    List<AttendanceRecord> findByStudentId(Long studentId);
    List<AttendanceRecord> findByStudentIdAndDate(Long studentId, LocalDate date);
    List<AttendanceRecord> findBySubjectCodeAndDate(String subjectCode, LocalDate date);
    
    Optional<AttendanceRecord> findByStudentIdAndDateAndPeriod(Long studentId, LocalDate date, Integer period);
    List<AttendanceRecord> findBySubjectCodeAndDateAndPeriod(String subjectCode, LocalDate date, Integer period);

    List<AttendanceRecord> findByStudentIdAndDateBetween(Long studentId, LocalDate start, LocalDate end);
    List<AttendanceRecord> findByMarkedBy(String markedBy);

    Optional<AttendanceRecord> findByStudentIdAndSubjectCodeAndDateAndPeriod(
        Long studentId,
        String subjectCode,
        java.time.LocalDate date,
        Integer period
    );

}
