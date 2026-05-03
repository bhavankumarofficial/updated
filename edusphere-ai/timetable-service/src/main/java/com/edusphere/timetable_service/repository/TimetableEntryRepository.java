package com.edusphere.timetable_service.repository;

import com.edusphere.timetable_service.entity.TimetableEntry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface TimetableEntryRepository
    extends JpaRepository<TimetableEntry, Long> {

    Optional<TimetableEntry> findByDepartmentAndSemesterAndSection(
        String department, Integer semester, String section
    );

    List<TimetableEntry> findByDepartmentAndSemester(
        String department, Integer semester
    );

    List<TimetableEntry> findByDepartment(String department);

    List<TimetableEntry> findByPublishedTrue();
}
