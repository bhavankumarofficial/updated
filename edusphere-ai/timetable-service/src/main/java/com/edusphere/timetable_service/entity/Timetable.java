package com.edusphere.timetable_service.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "timetables")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Timetable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String department;
    private String semester;
    private String section;

    @Enumerated(EnumType.STRING)
    private TimetableStatus status;

    @Column(columnDefinition = "TEXT")
    private String scheduleData; // JSON blob of the grid

    @Column(columnDefinition = "TEXT")
    private String facultyAssignments; // JSON mapping

    private String generatedBy;
    private LocalDateTime createdAt = LocalDateTime.now();
    private LocalDateTime updatedAt;

    public enum TimetableStatus {
        DRAFT,
        HOD_REVIEW,
        PRINCIPAL_APPROVAL,
        PUBLISHED
    }
}
