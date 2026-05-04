package com.edusphere.attendanceservice.repository;

import com.edusphere.attendanceservice.model.CurriculumNotification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CurriculumNotificationRepository extends JpaRepository<CurriculumNotification, Long> {
}
