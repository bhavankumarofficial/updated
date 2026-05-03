package com.edusphere.placementservice.repository;

import com.edusphere.placementservice.model.PlacementCriteria;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PlacementCriteriaRepository extends JpaRepository<PlacementCriteria, Long> {
}
