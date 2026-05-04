package com.edusphere.attendanceservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Entity
@Table(name = "attendance_summaries")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AttendanceSummary {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "student_id", unique = true, nullable = false)
    private Long studentId;

    private String department;
    private String semester;
    private Integer year;

    @Column(name = "total_classes")
    private Integer totalClasses;

    @Column(name = "total_present")
    private Integer totalPresent;

    private Double percentage;

    @Column(name = "last_updated")
    private LocalDateTime lastUpdated;

    @PrePersist
    @PreUpdate
    protected void onUpdate() {
        lastUpdated = LocalDateTime.now();
        if (totalClasses != null && totalClasses > 0) {
            percentage = (double) totalPresent / totalClasses * 100;
        } else {
            percentage = 0.0;
        }
    }
}
