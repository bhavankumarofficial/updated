package com.edusphere.placementservice.repository;

import com.edusphere.placementservice.model.Resume;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ResumeRepository extends JpaRepository<Resume, Long> {
    List<Resume> findByShortlistedTrue();
    List<Resume> findByShortlistedTrueOrderByAtsScoreDesc();
}
