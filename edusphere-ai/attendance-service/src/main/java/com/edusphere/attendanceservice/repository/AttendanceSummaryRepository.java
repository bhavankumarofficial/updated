package com.edusphere.attendanceservice.repository;

import com.edusphere.attendanceservice.model.AttendanceSummary;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface AttendanceSummaryRepository extends JpaRepository<AttendanceSummary, Long> {
    Optional<AttendanceSummary> findByStudentId(Long studentId);
    List<AttendanceSummary> findByDepartmentAndPercentageLessThan(String department, Double percentage);
    List<AttendanceSummary> findByDepartment(String department);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("""
        UPDATE AttendanceSummary s
        SET s.totalClasses = s.totalClasses + 1
        WHERE s.studentId = :studentId AND s.subjectCode = :subjectCode
    """)
    int incrementTotalClasses(@org.springframework.data.repository.query.Param("studentId") Long studentId, @org.springframework.data.repository.query.Param("subjectCode") String subjectCode);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("""
        UPDATE AttendanceSummary s
        SET s.totalPresent = s.totalPresent + 1
        WHERE s.studentId = :studentId AND s.subjectCode = :subjectCode
    """)
    int incrementTotalPresent(@org.springframework.data.repository.query.Param("studentId") Long studentId, @org.springframework.data.repository.query.Param("subjectCode") String subjectCode);

    @org.springframework.data.jpa.repository.Modifying
    @org.springframework.data.jpa.repository.Query("""
        UPDATE AttendanceSummary s
        SET s.totalPresent = GREATEST(s.totalPresent - 1, 0)
        WHERE s.studentId = :studentId AND s.subjectCode = :subjectCode
    """)
    int decrementTotalPresent(@org.springframework.data.repository.query.Param("studentId") Long studentId, @org.springframework.data.repository.query.Param("subjectCode") String subjectCode);
}
