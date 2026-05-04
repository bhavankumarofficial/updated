package com.edusphere.timetable_service.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "curriculum_subjects",
    uniqueConstraints = @UniqueConstraint(
        columnNames = {"department","semester","subject_code"}
    )
)
@Data
@NoArgsConstructor
@AllArgsConstructor
public class CurriculumSubject {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 10)
    private String department;      // IT, CSE, ECE, EEE, MECH, CIVIL

    @Column(nullable = false)
    private Integer semester;       // 1-8

    @Column(name = "subject_code", nullable = false, length = 20)
    private String subjectCode;     // e.g. CS8391

    @Column(nullable = false, length = 10)
    private String acronym;         // e.g. DS

    @Column(nullable = false)
    private String title;           // e.g. Data Structures

    @Column(nullable = false, length = 10)
    private String subjectType;     // HS, BS, ES, PC, PE, OE, EEC

    @Column(nullable = false)
    private Integer lectureHours;   // L

    @Column(nullable = false)
    private Integer tutorialHours;  // T

    @Column(nullable = false)
    private Integer practicalHours; // P

    @Column(nullable = false)
    private Double credits;         // C

    @Column(nullable = false)
    private Boolean isLab = false;  // true if P > 0 and L = 0

    // ── Workflow fields ──────────────────────────────────────────────────────
    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private CurriculumStatus status = CurriculumStatus.DRAFT;

    @Column(columnDefinition = "TEXT")
    private String hodRemarks;

    @Column(columnDefinition = "TEXT")
    private String principalRemarks;

    private LocalDateTime submittedAt;
    private LocalDateTime reviewedAt;
    private LocalDateTime publishedAt;

    @Column(length = 100)
    private String submittedBy;     // HOD name/email who submitted

    @Column(length = 100)
    private String reviewedBy;      // Principal name/email who reviewed
}
