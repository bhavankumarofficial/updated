package com.edusphere.timetable_service.repository;

import com.edusphere.timetable_service.entity.CurriculumStatus;
import com.edusphere.timetable_service.entity.CurriculumSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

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

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Transactional
    @Query("DELETE FROM CurriculumSubject c WHERE c.department = :dept AND c.semester = :sem")
    void deleteByDepartmentAndSemester(@Param("dept") String dept, @Param("sem") Integer sem);

    // ── Workflow queries ──────────────────────────────────────────────────────

    List<CurriculumSubject> findByDepartmentAndSemesterAndStatus(
        String department, Integer semester, CurriculumStatus status
    );

    /**
     * Representative rows for all dept+sem groups in PENDING_REVIEW.
     * Using a standard JPQL group-by-like approach for portability.
     */
    @Query("SELECT c FROM CurriculumSubject c WHERE c.status = :status AND c.id IN " +
           "(SELECT MIN(c2.id) FROM CurriculumSubject c2 WHERE c2.status = :status GROUP BY c2.department, c2.semester)")
    List<CurriculumSubject> findDistinctDeptSemPending(@Param("status") CurriculumStatus status);

    /**
     * First record for a dept+sem — used to read workflow status.
     * Returns Optional to avoid NullPointerException when no curriculum exists.
     */
    @Query("SELECT c FROM CurriculumSubject c "
         + "WHERE c.department = :dept AND c.semester = :sem "
         + "ORDER BY c.id ASC")
    List<CurriculumSubject> findByDeptAndSemOrderById(
        @Param("dept") String dept,
        @Param("sem") Integer sem
    );
}
