package com.edusphere.timetable_service.repository;

import com.edusphere.timetable_service.entity.CurriculumNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface CurriculumNotificationRepository
        extends JpaRepository<CurriculumNotification, Long> {

    /** All unread notifications for a PRINCIPAL (no dept filter) */
    List<CurriculumNotification> findByRecipientRoleAndIsReadFalseOrderByCreatedAtDesc(String role);

    /** All unread notifications for an HOD in a specific dept */
    List<CurriculumNotification> findByRecipientRoleAndRecipientDeptAndIsReadFalseOrderByCreatedAtDesc(
            String role, String dept);

    /** All notifications for a role (read + unread) — for bell count */
    List<CurriculumNotification> findByRecipientRoleOrderByCreatedAtDesc(String role);

    List<CurriculumNotification> findByRecipientRoleAndRecipientDeptOrderByCreatedAtDesc(
            String role, String dept);
}
