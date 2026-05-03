package com.edusphere.timetable_service.repository;

import com.edusphere.timetable_service.entity.CurriculumSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CurriculumSubjectRepository
    extends JpaRepository<CurriculumSubject, Long> {

    List<CurriculumSubject> findByDepartmentAndSemester(
        String department, Integer semester
    );

    List<CurriculumSubject> findByDepartment(String department);

    boolean existsByDepartmentAndSemesterAndSubjectCode(
        String department, Integer semester, String subjectCode
    );

    void deleteByDepartmentAndSemester(
        String department, Integer semester
    );
}
