package com.edusphere.timetable_service.repository;

import com.edusphere.timetable_service.entity.Timetable;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface TimetableRepository extends JpaRepository<Timetable, Long> {
    Optional<Timetable> findByDepartmentAndSemesterAndSection(String department, String semester, String section);
    List<Timetable> findByDepartment(String department);
    List<Timetable> findByDepartmentAndStatus(String department, Timetable.TimetableStatus status);
}
